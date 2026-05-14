'use client';

import React from "react"

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { programsService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function CreateProgramPage() {
  useAuthGuard(['institution']);

  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    program_type: 'degree',
    description: '',
    duration_months: '',
    mode: '',
    location: '',
    price_min: '',
    price_max: '',
    link: '',
    is_active: true,
    skills_required: '',
  });
  const [flyerFile, setFlyerFile] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.program_type) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const durationMonths = formData.duration_months ? parseInt(formData.duration_months) : undefined;
      if (durationMonths !== undefined && durationMonths < 1) {
        toast({
          title: 'Error',
          description: 'Duration must be at least 1 month',
          variant: 'destructive',
        });
        return;
      }

      const priceMin = formData.price_min ? parseFloat(formData.price_min) : undefined;
      const priceMax = formData.price_max ? parseFloat(formData.price_max) : undefined;
      if (priceMin !== undefined && priceMin < 0) {
        toast({
          title: 'Error',
          description: 'Minimum price must be 0 or more',
          variant: 'destructive',
        });
        return;
      }
      if (priceMax !== undefined && priceMax < 0) {
        toast({
          title: 'Error',
          description: 'Maximum price must be 0 or more',
          variant: 'destructive',
        });
        return;
      }

      const payload = {
        title: formData.title,
        program_type: formData.program_type as 'diploma' | 'degree' | 'master' | 'certificate',
        description: formData.description,
        duration_months: durationMonths,
        mode: formData.mode ? (formData.mode as 'online' | 'onsite' | 'hybrid' | 'physical') : undefined,
        location: formData.location || undefined,
        price_min: priceMin,
        price_max: priceMax,
        link: formData.link || undefined,
        is_active: formData.is_active,
      };

      console.log('Create program payload:', payload);

      const newProgram = await programsService.createProgram(payload as any);
      console.log('Create program response:', newProgram);

      // Upload flyer if one was selected
      if (flyerFile) {
        try {
          await programsService.uploadFlyer(newProgram.id, flyerFile);
        } catch (uploadErr) {
          console.error('Flyer upload failed', uploadErr);
          toast({ title: 'Warning', description: 'Program created but flyer upload failed.', variant: 'destructive' });
        }
      }

      const skills = formData.skills_required
        ? formData.skills_required.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      if (skills.length > 0) {
        try {
          await programsService.setProgramSkills(newProgram.id, skills);
          console.log('Set program skills response:', { programId: newProgram.id, skills });
        } catch (skillsError) {
          console.error('Set program skills failed:', skillsError);
          toast({
            title: 'Warning',
            description: 'Program created, but skills could not be saved.',
            variant: 'destructive',
          });
        }
      }
      toast({
        title: 'Success',
        description: 'Program created successfully',
      });

      router.push(`/app/institution/programs/${newProgram.id}`);
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Error creating program:', { status, data, message: error?.message });
      console.error('Create program raw error:', error);
      console.error('Create program response:', error?.response);
      console.error('Create program response data (string):', JSON.stringify(data));

      const detail = data?.detail;
      let message = 'Failed to create program';

      if (Array.isArray(detail)) {
        message = detail
          .map((d: any) => {
            const loc = Array.isArray(d.loc) ? d.loc.join('.') : '';
            return d?.msg ? (loc ? `${loc}: ${d.msg}` : d.msg) : JSON.stringify(d);
          })
          .join(' | ');
      } else if (typeof detail === 'string') {
        message = detail;
      } else if (detail) {
        message = JSON.stringify(detail);
      } else if (error?.message) {
        message = error.message;
      }

      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Create Program</h1>
        <p className="text-slate-600 mt-2">Add a new educational program</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Program Title *
            </label>
            <Input
              name="title"
              placeholder="e.g., Advanced Python Development"
              value={formData.title}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* Program Type */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Program Type *
            </label>
            <select
              name="program_type"
              value={formData.program_type}
              onChange={handleChange}
              disabled={loading}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
            >
              <option value="diploma">Diploma</option>
              <option value="degree">Degree</option>
              <option value="master">Master</option>
              <option value="certificate">Certificate</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              placeholder="Describe the program, content, and learning outcomes..."
              value={formData.description}
              onChange={handleChange}
              disabled={loading}
              rows={6}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Duration (months)
            </label>
            <Input
              name="duration_months"
              type="number"
              placeholder="e.g., 6"
              value={formData.duration_months}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* Mode */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Mode
            </label>
            <select
              name="mode"
              value={formData.mode}
              onChange={handleChange}
              disabled={loading}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
            >
              <option value="">Select mode</option>
              <option value="online">Online</option>
              <option value="onsite">Onsite</option>
              <option value="hybrid">Hybrid</option>
              <option value="physical">Physical</option>
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Location
            </label>
            <Input
              name="location"
              placeholder="e.g., Colombo"
              value={formData.location}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Price Range
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="price_min"
                type="number"
                placeholder="Min price"
                value={formData.price_min}
                onChange={handleChange}
                disabled={loading}
              />
              <Input
                name="price_max"
                type="number"
                placeholder="Max price"
                value={formData.price_max}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          {/* Link */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Program Link
            </label>
            <Input
              name="link"
              placeholder="https://example.com/program"
              value={formData.link}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* Active */}
          <div className="flex items-center gap-2">
            <input
              id="is_active"
              name="is_active"
              type="checkbox"
              checked={formData.is_active}
              onChange={handleCheckboxChange}
              disabled={loading}
              className="h-4 w-4"
            />
            <label htmlFor="is_active" className="text-sm font-medium text-slate-900">
              Active
            </label>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Skills Taught (comma-separated)
            </label>
            <Input
              name="skills_required"
              placeholder="e.g., Python, Django, SQL, Docker"
              value={formData.skills_required}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* Submit */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Program Flyer (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFlyerFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
              disabled={loading}
              className="mb-4"
            />

            <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Program...
              </>
            ) : (
              'Create Program'
            )}
          </Button>
            </div>
        </form>
      </Card>
      </div>
    </div>
  );
}
