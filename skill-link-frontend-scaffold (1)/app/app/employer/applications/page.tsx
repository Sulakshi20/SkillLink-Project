"use client";

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useAuth } from '@/lib/auth-context';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { applicationsService, jobsService } from '@/lib/api-services';
import { apiClient } from '@/lib/api-client';
import { Application, Job } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, FileText, Play } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function ApplicationsPage() {
  useAuthGuard(['employer']);

  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { toast } = useToast();

  const { role } = useAuth();
  const searchParams = useSearchParams();
  const initialJobId = searchParams?.get?.('jobId') || null;
  const [selectedJobId, setSelectedJobId] = useState<string | null>(initialJobId);
  const [employerJobs, setEmployerJobs] = useState<Job[]>([]);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        setErrorMsg(null);
        if (role === 'employer') {
          if (!selectedJobId) {
            // Load employer's jobs so they can pick one
            const myJobs = await jobsService.getMyJobs({ limit: 100 });
            setEmployerJobs(myJobs.jobs || []);
            setApplications([]);
            setTotal(null);
            return;
          }

          // Call the explicit employer applicants endpoint and consume items
          const res: any = await apiClient.get(`/api/applications/job/${selectedJobId}`);
          const items = res?.items || res?.data || res?.applications || [];
          setApplications(Array.isArray(items) ? items : []);
          setTotal(res?.total ?? res?.count ?? (Array.isArray(items) ? items.length : 0));
        } else {
          // job seeker fallback
          const me = await applicationsService.getApplications();
          setApplications(me || []);
          setTotal((me && Array.isArray(me)) ? me.length : null);
        }
      } catch (error: any) {
        console.error('Error loading applications:', error);
        const status = error?.response?.status;
        if (status === 401) {
          setErrorMsg('Unauthorized — please sign in again');
          toast({ title: 'Unauthorized', description: 'Please sign in again to view applications.', variant: 'destructive' });
          try { apiClient.clearToken(); } catch (e) { /* ignore */ }
        } else if (status === 403) {
          setErrorMsg('Forbidden — you do not have permission to view these applications');
          toast({ title: 'Forbidden', description: 'You do not have permission to view these applications.', variant: 'destructive' });
        } else if (status === 404) {
          // mark empty
          setApplications([]);
          setTotal(0);
        } else {
          setErrorMsg('Failed to load applications');
          toast({ title: 'Error', description: 'Failed to load applications', variant: 'destructive' });
        }
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [toast, role, selectedJobId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Applications</h1>
        <p className="text-slate-600 mt-2">Review all candidate applications</p>
      </div>

      {/* Employer job selector */}
      {role === 'employer' && !selectedJobId && (
        <Card className="p-4">
          <h4 className="font-semibold mb-2">Select a job to view applications</h4>
          {employerJobs.length === 0 ? (
            <p className="text-sm text-slate-600">You have no jobs yet. Create one to collect applications.</p>
          ) : (
            <div className="flex gap-2 items-center">
              <select
                value={selectedJobId ?? ''}
                onChange={(e) => setSelectedJobId(e.target.value || null)}
                className="border px-3 py-2 rounded"
              >
                <option value="">-- Select a job --</option>
                {employerJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Card>
      )}

      {/* Applications List */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading applications...</p>
        </div>
      ) : selectedJobId && total === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No applications for this job</h3>
          <p className="text-slate-600 mt-2">No candidates have applied to this job yet.</p>
        </Card>
      ) : applications.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No applications yet</h3>
          <p className="text-slate-600 mt-2">Applications will appear here as candidates apply</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app: any) => {
            const jobTitle = app?.job?.title ?? 'Unknown Job';
            const company = app?.job?.company_name ?? '';
            const created = app?.created_at ? new Date(app.created_at) : null;
            const appliedOn = created && !isNaN(created.getTime()) ? created.toLocaleString() : '—';
            const applicant = app?.applicant || app?.user || null;

            // Build avatar/video URLs using static base if needed
            const STATIC_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
            const avatarVal = applicant?.avatar_url || applicant?.avatar_path || null;
            let avatarUrl = null;
            if (avatarVal) {
              if (avatarVal.startsWith('http')) {
                avatarUrl = avatarVal;
              } else {
                // Use backend avatar redirect for stored object keys or legacy uploads
                avatarUrl = `${STATIC_BASE}/api/users/${applicant?.id}/avatar`;
              }
            }

            const videoVal = applicant?.intro_video_url || applicant?.intro_video_path || null;
            let videoUrl = null;
            if (videoVal) {
              if (videoVal.startsWith('http')) {
                videoUrl = videoVal;
              } else {
                // If only a stored filename/path was returned, use backend redirect endpoint
                videoUrl = `${STATIC_BASE}/api/users/${applicant?.id}/video`;
              }
            }

            const skills: string[] = Array.isArray(applicant?.resume_skills) ? Array.from(new Set(applicant.resume_skills)) : [];

            return (
              <Card key={app.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-16 flex-shrink-0">
                    <Avatar>
                      {avatarUrl ? <AvatarImage src={avatarUrl} alt={`${applicant?.full_name} avatar`} /> : <AvatarFallback>{(applicant?.full_name || 'U').charAt(0)}</AvatarFallback>}
                    </Avatar>
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-slate-900">{jobTitle}</h3>
                        <p className="text-sm text-slate-600">{company}</p>
                        <p className="text-sm text-slate-500 mt-2">Applied on {appliedOn}</p>
                      </div>
                      <div>
                        <Badge className={getStatusColor(app.status)}>{String(app.status).charAt(0).toUpperCase() + String(app.status).slice(1)}</Badge>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <p className="font-medium text-slate-900">{applicant?.full_name || 'Unnamed Applicant'}</p>
                        <p className="text-sm text-slate-500">{applicant?.email || 'No email'}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        {videoUrl && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <button className="inline-flex items-center gap-2 px-3 py-1 border rounded" aria-label={`Play intro video for ${applicant?.full_name}`} onClick={() => setVideoSrc(videoUrl)}>
                                <Play className="h-4 w-4" />
                                Intro
                              </button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogTitle>{applicant?.full_name} - Intro Video</DialogTitle>
                              <DialogDescription>
                                <video src={videoUrl} controls className="w-full h-auto mt-2" />
                              </DialogDescription>
                            </DialogContent>
                          </Dialog>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {skills.length > 0 ? (
                            skills.map((s) => (
                              <Badge key={s} className="bg-blue-100 text-blue-800">{s}</Badge>
                            ))
                          ) : (
                            <span className="text-sm text-slate-500">No skills listed</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
 
