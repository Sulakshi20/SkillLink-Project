'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { programsService } from '@/lib/api-services';
import { Program } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ProgramInterestLearner } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function InstitutionProgramDetailPage() {
  useAuthGuard(['institution']);

  const params = useParams<{ id?: string | string[] }>();
  const programId = Array.isArray(params?.id) ? params?.id[0] : params?.id;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [learners, setLearners] = useState<ProgramInterestLearner[]>([]);
  const [loadingLearners, setLoadingLearners] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [flyerFile, setFlyerFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (!programId) return;
    const loadProgram = async () => {
      try {
        const result = await programsService.getProgramById(programId);
        setProgram(result);
        setFormData(result ? ({
          title: result.title || '',
          description: result.description || '',
          duration_months: result.duration_months ?? '',
          mode: result.mode || '',
          location: result.location || '',
          price_min: result.price_min ?? '',
          price_max: result.price_max ?? '',
          link: result.link || '',
          is_active: result.is_active ?? true,
          skills_required: Array.isArray(result.skills_required) ? result.skills_required.join(', ') : '',
        }) : null);
        setErrorMessage(null);
      } catch (error: any) {
        const status = error?.response?.status;
        if (status === 404) {
          setErrorMessage('Program not found.');
        } else {
          setErrorMessage('Failed to load program.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadProgram();
  }, [programId]);

  useEffect(() => {
    if (!programId) return;
    const loadLearners = async () => {
      setLoadingLearners(true);
      try {
        const items: any = await programsService.getProgramInterestsList(programId as string, 100, 0);
        // service returns [] on validation errors
        setLearners(Array.isArray(items) ? items : (items.items || []));
      } catch (err: any) {
        // Unexpected errors should notify but not crash the UI
        console.debug('Failed to load program learners', err?.response?.data || err.message || err);
        toast({ title: 'Error', description: 'Failed to load interested learners', variant: 'destructive' });
      } finally {
        setLoadingLearners(false);
      }
    };

    loadLearners();
  }, [programId, toast]);

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-slate-600">Loading program...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="space-y-4">
        <p className="text-slate-700">{errorMessage}</p>
        <Link href="/app/institution/programs">
          <Button variant="outline">Back to Programs</Button>
        </Link>
      </div>
    );
  }

  if (!program) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{program.title}</h1>
          {program.program_type && (
            <p className="text-slate-600 mt-1 capitalize">{program.program_type}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/institution/programs">
            <Button variant="outline">Back</Button>
          </Link>
          <Button variant="outline" onClick={() => setIsEditing((s) => !s)}>
            {isEditing ? 'Cancel' : 'Edit'}
          </Button>
          <button
            className="px-3 py-1 bg-red-600 text-white rounded"
            onClick={async () => {
              if (!confirm(`Delete program "${program.title}"? This cannot be undone.`)) return;
              try {
                await programsService.deleteProgram(String(program.id));
                toast({ title: 'Deleted', description: 'Program removed', variant: 'success' });
                router.push('/app/institution/programs');
              } catch (err: any) {
                console.error('Failed to delete program', err);
                toast({ title: 'Error', description: 'Failed to delete program', variant: 'destructive' });
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>
      <Card className="p-6 space-y-4">
        {!isEditing ? (
          <>
            {program.flyer_url && (
              <div className="mb-4">
                <img src={program.flyer_url} alt="Program flyer" className="w-full max-h-64 object-cover rounded" />
              </div>
            )}
            {program.description && (
              <div>
                <p className="text-sm font-medium text-slate-600">Description</p>
                <p className="text-slate-900 mt-1">{program.description}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {program.duration_months !== undefined && (
                <div>
                  <p className="text-sm font-medium text-slate-600">Duration</p>
                  <p className="text-slate-900 mt-1">{program.duration_months} months</p>
                </div>
              )}

              {program.mode && (
                <div>
                  <p className="text-sm font-medium text-slate-600">Mode</p>
                  <p className="text-slate-900 mt-1 capitalize">{program.mode}</p>
                </div>
              )}

              {program.location && (
                <div>
                  <p className="text-sm font-medium text-slate-600">Location</p>
                  <p className="text-slate-900 mt-1">{program.location}</p>
                </div>
              )}

              {program.price_min !== undefined && program.price_max !== undefined && (
                <div>
                  <p className="text-sm font-medium text-slate-600">Price</p>
                  <p className="text-slate-900 mt-1">
                    ${program.price_min.toLocaleString()} - ${program.price_max.toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            {program.skills_required && program.skills_required.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-600">Skills</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {program.skills_required.map((skill) => (
                    <Badge key={skill} variant="outline">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {program.link && (
              <div>
                <p className="text-sm font-medium text-slate-600">Program Link</p>
                <a
                  className="text-blue-600 hover:underline"
                  href={program.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {program.link}
                </a>
              </div>
            )}
          </>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!program) return;
              setSaving(true);
              try {
                const payload: any = {
                  title: formData.title,
                  description: formData.description || undefined,
                  duration_months: formData.duration_months ? Number(formData.duration_months) : undefined,
                  mode: formData.mode || undefined,
                  location: formData.location || undefined,
                  price_min: formData.price_min !== '' ? Number(formData.price_min) : undefined,
                  price_max: formData.price_max !== '' ? Number(formData.price_max) : undefined,
                  link: formData.link || undefined,
                  is_active: !!formData.is_active,
                };

                const updated = await programsService.updateProgram(String(program.id), payload);
                // update skills if provided
                const skills = formData.skills_required ? formData.skills_required.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
                if (skills.length > 0) {
                  await programsService.setProgramSkills(String(program.id), skills);
                }

                setProgram({ ...updated, skills_required: skills.length > 0 ? skills : updated.skills_required });
                setIsEditing(false);
                toast({ title: 'Saved', description: 'Program updated', variant: 'success' });
                // upload flyer if one selected
                if (flyerFile) {
                  try {
                    await programsService.uploadFlyer(String(program.id), flyerFile);
                    const refreshed = await programsService.getProgramById(String(program.id));
                    setProgram(refreshed);
                  } catch (uploadErr) {
                    console.error('Flyer upload failed', uploadErr);
                    toast({ title: 'Warning', description: 'Program saved but flyer upload failed.', variant: 'destructive' });
                  }
                }
              } catch (err: any) {
                console.error('Failed to update program', err);
                toast({ title: 'Error', description: 'Failed to save program', variant: 'destructive' });
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Title</label>
              <Input name="title" value={formData.title} onChange={(e: any) => setFormData((p: any) => ({ ...p, title: e.target.value }))} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Description</label>
              <textarea name="description" rows={4} value={formData.description} onChange={(e: any) => setFormData((p: any) => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input name="duration_months" type="number" placeholder="Duration (months)" value={String(formData.duration_months ?? '')} onChange={(e: any) => setFormData((p: any) => ({ ...p, duration_months: e.target.value }))} />
              <Input name="mode" placeholder="Mode (online/onsite)" value={formData.mode} onChange={(e: any) => setFormData((p: any) => ({ ...p, mode: e.target.value }))} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input name="location" placeholder="Location" value={formData.location} onChange={(e: any) => setFormData((p: any) => ({ ...p, location: e.target.value }))} />
              <div className="flex gap-2">
                <Input name="price_min" type="number" placeholder="Min price" value={String(formData.price_min ?? '')} onChange={(e: any) => setFormData((p: any) => ({ ...p, price_min: e.target.value }))} />
                <Input name="price_max" type="number" placeholder="Max price" value={String(formData.price_max ?? '')} onChange={(e: any) => setFormData((p: any) => ({ ...p, price_max: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Program Link</label>
              <Input name="link" value={formData.link} onChange={(e: any) => setFormData((p: any) => ({ ...p, link: e.target.value }))} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Skills (comma-separated)</label>
              <Input name="skills_required" value={formData.skills_required} onChange={(e: any) => setFormData((p: any) => ({ ...p, skills_required: e.target.value }))} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Program Flyer (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e: any) => setFlyerFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
                disabled={saving}
                className="mb-2"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={saving}>
                {saving ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</>) : 'Save Changes'}
              </Button>
              <Button variant="outline" onClick={() => { setIsEditing(false); setFormData(program ? ({
                title: program.title || '',
                description: program.description || '',
                duration_months: program.duration_months ?? '',
                mode: program.mode || '',
                location: program.location || '',
                price_min: program.price_min ?? '',
                price_max: program.price_max ?? '',
                link: program.link || '',
                is_active: program.is_active ?? true,
                skills_required: Array.isArray(program.skills_required) ? program.skills_required.join(', ') : '',
              }) : null); }}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Card>
      {/* Interested learners */}
      <Card className="p-6">
        <h3 className="text-sm font-medium text-slate-600">Interested Learners</h3>
        {loadingLearners ? (
          <div className="flex items-center gap-2 mt-2 text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading learners...</span>
          </div>
        ) : learners.length === 0 ? (
          <p className="text-sm text-slate-500 mt-2">No learners have expressed interest yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {learners.map((l) => {
              const user = (l as any).user || null;
              const maybeAvatar = user?.avatar_url || user?.avatar_path;
              const STATIC_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
              let avatarUrl: string | null = null;
              if (maybeAvatar) {
                avatarUrl = String(maybeAvatar);
                if (!avatarUrl.startsWith('http')) {
                  const sep = avatarUrl.startsWith('/') ? '' : '/';
                  avatarUrl = `${STATIC_BASE}${sep}${avatarUrl}`;
                }
              }

              return (
                <div key={String(l.id)} className="flex items-center gap-4">
                  <div className="w-12 flex-shrink-0">
                    <Avatar>
                      {avatarUrl ? <AvatarImage src={avatarUrl} alt={`${user?.full_name} avatar`} /> : <AvatarFallback>{(user?.full_name || 'U').charAt(0)}</AvatarFallback>}
                    </Avatar>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{user?.full_name || 'Unnamed'}</p>
                        <p className="text-sm text-slate-500">{user?.email || 'No email'}</p>
                      </div>
                      <div className="text-xs text-slate-500">{l.created_at ?? ''}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
