'use client';

import { useAuth } from '@/lib/auth-context';
import { institutionsService } from '@/lib/api-services';
import { InstitutionCreatePayload, InstitutionProfile } from '@/lib/types';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User as UserIcon, FileUp } from 'lucide-react';
import { ProfileAvatar } from '@/components/shared/profile-avatar';
import { ProfileEditor } from '@/components/shared/profile-editor';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [profileLoading, setProfileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [institutionProfile, setInstitutionProfile] = useState<InstitutionProfile | null>(null);
  const [formData, setFormData] = useState<InstitutionCreatePayload>({
    name: '',
    description: '',
    website: '',
    email: '',
    phone: '',
    address: '',
    city: '',
  });

  useEffect(() => {
    if (!user || user.role !== 'institution') return;

    const loadInstitutionProfile = async () => {
      setProfileLoading(true);
      try {
        const result = await institutionsService.getMyInstitution();
        setInstitutionProfile(result);
        if (result) {
          setFormData({
            name: result.name || '',
            description: result.description || '',
            website: result.website || '',
            email: result.email || '',
            phone: result.phone || '',
            address: result.address || '',
            city: result.city || '',
          });
        }
      } catch (error) {
        console.error('Failed to load institution profile:', error);
        toast({
          title: 'Error',
          description: 'Failed to load institution profile',
          variant: 'destructive',
        });
      } finally {
        setProfileLoading(false);
      }
    };

    loadInstitutionProfile();
  }, [user, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || formData.name.trim().length < 2) {
      toast({
        title: 'Error',
        description: 'Institution name must be at least 2 characters',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      console.log('Institution profile payload:', formData);
      if (institutionProfile) {
        const updated = await institutionsService.updateMyInstitution(formData);
        console.log('Institution profile updated:', updated);
        setInstitutionProfile(updated);
        toast({
          title: 'Success',
          description: 'Institution profile updated',
        });
      } else {
        const created = await institutionsService.createInstitution(formData);
        console.log('Institution profile created:', created);
        setInstitutionProfile(created);
        toast({
          title: 'Success',
          description: 'Institution profile created',
        });
      }

      router.push('/app/institution/programs/new');
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Institution profile error:', { status, data, error });
      toast({
        title: 'Error',
        description: data?.detail || 'Failed to save institution profile',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!user) {
    return <div className="text-center py-12">User not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <p className="text-sm text-slate-500">Welcome back!</p>
        <h1 className="text-3xl font-bold text-slate-900">{user.email}</h1>
        <div className="flex items-center gap-3 mt-2">
          <Badge className="capitalize bg-blue-100 text-blue-800">{user.role.replace('_', ' ')}</Badge>
          <h2 className="text-lg text-slate-700">Profile</h2>
        </div>
        <p className="text-slate-600 mt-1">View and manage your account information</p>
      </div>

      <Card className="p-8">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <ProfileAvatar />
            
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{user.full_name}</h2>
              <Badge className="mt-2 capitalize bg-blue-100 text-blue-800">
                {user.role.replace('_', ' ')}
              </Badge>
            </div>
          </div>

          <hr className="border-slate-200" />

          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-600">Email</p>
              <p className="text-slate-900 mt-1">{user.email}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600">Location</p>
              <p className="text-slate-900 mt-1">{(user as any).location || 'Not set'}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600">User ID</p>
              <p className="text-slate-900 font-mono text-sm mt-1">{user.id}</p>
            </div>

            {user.created_at && (
              <div>
                <p className="text-sm font-medium text-slate-600">Member Since</p>
                <p className="text-slate-900 mt-1">
                  {new Date(user.created_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {(user.role === 'job_seeker' || user.role === 'student') && (
        <Card className="p-8">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-slate-900">My Skills</h2>
            <p className="text-slate-600 text-sm mt-1">
              {user.resume_skills_count != null
                ? `${user.resume_skills_count} skill${user.resume_skills_count !== 1 ? 's' : ''} extracted from your resume`
                : 'Skills extracted from your uploaded resume'}
            </p>
          </div>

          {user.resume_skills && user.resume_skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.resume_skills.map((skill, index) => (
                <Badge
                  key={`skill-${index}`}
                  className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 text-sm font-medium"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-500 mb-4">
                No skills extracted yet. Upload your resume to generate skills.
              </p>
              <Button
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-50"
                onClick={() => router.push('/app/jobseeker/resume')}
              >
                <FileUp className="h-4 w-4 mr-2" />
                Upload Resume
              </Button>
            </div>
          )}
        </Card>
      )}

      {user.role === 'job_seeker' && <ProfileEditor />}

      {user.role === 'institution' && (
        <Card className="p-8">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-slate-900">
              {institutionProfile ? 'Edit Institution Profile' : 'Create Institution Profile'}
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              This profile is required before creating programs.
            </p>
          </div>

          {profileLoading ? (
            <div className="text-center py-6">
              <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-slate-600 text-sm">Loading institution profile...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Institution Name *
                </label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="Your Institution Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={saving}
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                  placeholder="Describe your institution"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Website
                </label>
                <Input
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="https://yourinstitution.edu"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Email
                  </label>
                  <Input
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="info@institution.edu"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Phone
                  </label>
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="+94 76 123 4567"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Address
                  </label>
                  <Input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Colombo 03"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    City
                  </label>
                  <Input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Colombo"
                  />
                </div>
              </div>

              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : institutionProfile ? (
                  'Update Profile'
                ) : (
                  'Create Profile'
                )}
              </Button>
            </form>
          )}
        </Card>
      )}
    </div>
  );
}
