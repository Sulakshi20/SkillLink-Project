'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { jobsService, notificationsService } from '@/lib/api-services';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Loader2, Users, Play, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

function safeDateString(s?: string | null) {
  if (!s) return '—';
  const d = new Date(s);
  return isNaN(d.getTime()) ? '—' : d.toLocaleString();
}

function MessageButton({ applicant, item, jobTitle, companyName }: any) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [meetingLink, setMeetingLink] = useState('');

  useEffect(() => {
    if (open) {
      const defaultTitle = `Message regarding ${jobTitle ?? 'Unknown Job'}`;
      const defaultMessage = `Hi ${applicant?.full_name || ''},\n\nCongratulations — you have been shortlisted for the ${jobTitle ?? 'Unknown Job'} position at ${companyName || ''}. The next interview is at 11:00 AM on 2026-04-12. Please join the meeting using the link below.\n\nBest,\n`;
      setTitle(defaultTitle);
      setMessage(defaultMessage);
      setMeetingLink('');
    }
  }, [open, applicant, jobTitle, companyName]);

  const send = async () => {
    if (sending) return;
    setSending(true);
    try {
      const userId = applicant?.id || applicant?.user_id || item?.applicant_id;
      if (!userId) throw new Error('No user id available');
      // Only include `link` in the notification payload if the employer provided a meeting link.
      const messageWithLink = meetingLink?.trim() ? `${message}\n\nMeeting link: ${meetingLink.trim()}` : message;
      const payload: any = { user_id: Number(userId), title: title || `Message regarding ${jobTitle}`, message: messageWithLink };
      if (meetingLink?.trim()) payload.link = meetingLink.trim();
      await notificationsService.sendToUser(payload);
      window.alert('Message sent');
      setOpen(false);
    } catch (e: any) {
      console.error('Failed to send message', e);
      window.alert('Failed to send message: ' + (e?.message || e));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">Message</Button>
        </DialogTrigger>

        <DialogContent>
          <DialogTitle>Send message to {applicant?.full_name || 'applicant'}</DialogTitle>
          <div className="space-y-3 mt-4">
            <div>
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div>
              <Label>Meeting link (Google Meet / Zoom) — optional</Label>
              <Input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://meet.google.com/... or https://zoom.us/j/..." />
            </div>

            <div>
              <Label>Message</Label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={send} disabled={sending}>{sending ? 'Sending…' : 'Send'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function CandidatesPage() {
  useAuthGuard(['employer']);

  const searchParams = useSearchParams();
  const qsJobId = searchParams?.get?.('jobId');
  const [jobId, setJobId] = useState<string | null>(qsJobId || null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const videoObjectUrlRef = useRef<string | null>(null);
  const [employerJobs, setEmployerJobs] = useState<any[]>([]);

  // cleanup any created object URL when video is closed or component unmounts
  useEffect(() => {
    return () => {
      if (videoObjectUrlRef.current) {
        try { URL.revokeObjectURL(videoObjectUrlRef.current); } catch (e) {}
        videoObjectUrlRef.current = null;
      }
    };
  }, []);

  const { role } = useAuth();
  const loadCandidates = useCallback(async (jid?: string | null) => {
    const id = jid ?? jobId;
    if (!id) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res: any = await apiClient.get(`/api/jobs/${id}/candidates`);
      setData(res);
    } catch (err: any) {
      console.error('Failed to load candidates', err);
      const status = err?.response?.status;
      if (status === 401) setError('Unauthorized — please sign in');
      else if (status === 403) setError('Forbidden — you do not have permission');
      else setError('Network error — failed to load candidates');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    setJobId(qsJobId || null);
  }, [qsJobId]);

  useEffect(() => {
    const loadJobs = async () => {
      if (role !== 'employer') return;
      try {
        // Prefer the helper which tries common endpoints
        // Do not request more than the backend's max limit (100)
        const res = await jobsService.getMyJobs({ limit: 100 });
        setEmployerJobs(res.jobs || []);
      } catch (e) {
        console.debug('jobsService.getMyJobs failed, falling back to explicit endpoint', e);
        try {
          const raw: any = await apiClient.get('/api/employer/jobs');
          // Normalize response shapes
          let jobs: any[] = [];
          if (Array.isArray(raw)) jobs = raw;
          else if (raw?.jobs) jobs = raw.jobs;
          else if (raw?.items) jobs = raw.items;
          else if (raw?.data && Array.isArray(raw.data)) jobs = raw.data;
          setEmployerJobs(jobs.map((j: any) => ({ ...j, id: String(j.id) })));
        } catch (err) {
          console.debug('Explicit /api/employer/jobs fetch failed', err);
          setEmployerJobs([]);
        }
      }
    };
    loadJobs();
  }, [role]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const items: any[] = data?.items && Array.isArray(data.items) ? data.items : [];
  const jobTitle = data?.job_title ?? 'Unknown Job';
  const companyName = data?.company_name ?? '';
  const total = data?.total ?? (items.length || 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Candidates</h1>
        <p className="text-slate-600 mt-2">View and rank candidates</p>
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">{jobTitle || 'Unknown Job'}</h2>
            <p className="text-sm text-slate-600">{companyName}</p>
            <p className="text-xs text-slate-500">Total candidates: {total}</p>
          </div>
          <div>
            <label className="text-sm text-slate-600 mr-2">Job</label>
            {role === 'employer' && employerJobs.length > 0 ? (
              <select value={jobId ?? ''} onChange={(e) => setJobId(e.target.value || null)} className="border px-2 py-1 rounded">
                <option value="">-- Select a job --</option>
                {employerJobs.map((j) => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </select>
            ) : (
              <input value={jobId ?? ''} onChange={(e) => setJobId(e.target.value || null)} className="border px-2 py-1 rounded" placeholder="jobId" />
            )}
            <button onClick={() => loadCandidates(jobId)} className="ml-2 px-3 py-1 bg-blue-600 text-white rounded">Load</button>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading candidates...</p>
        </div>
      ) : error ? (
        <Card className="p-6 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => loadCandidates()} className="px-3 py-1 bg-blue-600 text-white rounded">Retry</button>
          </div>
        </Card>
      ) : items.length === 0 ? (
        <Card className="p-12 text-center">
          <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No candidates found for this job</h3>
          <p className="text-slate-600 mt-2">Try a different Job ID or invite candidates.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item: any) => {
            const applicant = item?.applicant || {};
            const avatarPath = applicant?.avatar_path;
            const STATIC_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
            const avatarUrl = avatarPath ? (avatarPath.startsWith('http') ? avatarPath : `${STATIC_BASE}${avatarPath}`) : null;
            const videoPath = applicant?.intro_video_path;
            const videoUrl = videoPath ? (videoPath.startsWith('http') ? videoPath : `${STATIC_BASE}${videoPath}`) : null;
            const skills = Array.isArray(applicant?.resume_skills) ? Array.from(new Set(applicant.resume_skills.filter(Boolean))) : [];

            return (
              <Card key={item.application_id} className="p-6 hover:shadow-lg">
                <div className="flex gap-4">
                  <div className="w-16 flex-shrink-0">
                    <Avatar>
                      {avatarUrl ? <AvatarImage src={avatarUrl} alt={`${applicant?.full_name} avatar`} /> : <AvatarFallback>{(applicant?.full_name || 'U').charAt(0)}</AvatarFallback>}
                    </Avatar>
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-900">{applicant?.full_name || 'Unnamed'}</p>
                        <p className="text-sm text-slate-500">{applicant?.email || 'No email'}</p>
                        <p className="text-sm text-slate-500 mt-2">Applied on {safeDateString(item.created_at)}</p>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-bold text-blue-600">{typeof item.score_pct === 'number' ? `${item.score_pct.toFixed(2)}%` : String(item.score_pct ?? '')}</div>
                        <div className="text-sm text-slate-500">Skill {typeof item.skill_score_pct === 'number' ? `${item.skill_score_pct.toFixed(2)}%` : String(item.skill_score_pct ?? '')} • Semantic {typeof item.semantic_score_pct === 'number' ? `${item.semantic_score_pct.toFixed(2)}%` : String(item.semantic_score_pct ?? '')}</div>
                        <Badge className="mt-2">{String(item.application_status || item.status || 'pending').charAt(0).toUpperCase() + String(item.application_status || item.status || 'pending').slice(1)}</Badge>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex flex-wrap gap-2">
                        {skills.length > 0 ? skills.map((s) => <Badge key={s} className="bg-blue-100 text-blue-800">{s}</Badge>) : <span className="text-sm text-slate-500">No skills listed</span>}
                      </div>

                      <div className="flex items-center gap-2">
                        {Array.isArray(item.matched_skills) && item.matched_skills.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {item.matched_skills.map((s: string) => <Badge key={`m-${s}`} className="bg-green-100 text-green-800">{s}</Badge>)}
                          </div>
                        )}

                        {Array.isArray(item.missing_skills) && item.missing_skills.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {item.missing_skills.map((s: string) => <span key={`mm-${s}`} className="text-xs text-slate-500 px-2 py-1 border rounded">{s}</span>)}
                          </div>
                        )}

                        {videoUrl && (
                          <>
                            <Dialog>
                              <DialogTrigger asChild>
                                <button
                                  className="inline-flex items-center gap-2 px-3 py-1 border rounded"
                                  onClick={async () => {
                                    try {
                                      // If the path is a remote URL, open directly. Otherwise fetch as blob (includes auth headers).
                                      if (videoPath && videoPath.startsWith('http')) {
                                        setVideoSrc(videoPath);
                                      } else if (videoPath) {
                                        const fetchPath = videoPath.startsWith('/') ? videoPath : `/${videoPath}`;
                                        // apiClient.get returns response.data; when responseType is 'blob' it will be the Blob itself
                                        const blob: any = await apiClient.get(fetchPath, { responseType: 'blob' });
                                        const blobUrl = URL.createObjectURL(blob);
                                        // store to revoke later
                                        if (videoObjectUrlRef.current) URL.revokeObjectURL(videoObjectUrlRef.current);
                                        videoObjectUrlRef.current = blobUrl;
                                        setVideoSrc(blobUrl);
                                      } else {
                                        // fallback to computed URL if no raw path
                                        setVideoSrc(videoUrl);
                                      }
                                    } catch (e) {
                                      console.error('Failed to load intro video', e);
                                      setError('Failed to load intro video');
                                    }
                                  }}
                                >
                                  <Play className="h-4 w-4" />
                                  Intro
                                </button>
                              </DialogTrigger>

                              <DialogContent>
                                <DialogTitle>{applicant?.full_name} - Intro Video</DialogTitle>
                                <DialogDescription asChild>
                                  <div>
                                    <video src={videoSrc || videoUrl} controls className="w-full h-auto mt-2" />
                                    <div className="mt-2 text-sm">
                                      <a href={videoUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline">Open video in new tab</a>
                                    </div>
                                  </div>
                                </DialogDescription>
                              </DialogContent>
                            </Dialog>

                            <MessageButton applicant={applicant} item={item} jobTitle={jobTitle} companyName={companyName} />
                          </>
                        )}
                      </div>
                    </div>

                    {Array.isArray(item.explanations) && item.explanations.length > 0 && (
                      <details className="mt-4 text-sm text-slate-600">
                        <summary className="flex items-center gap-2 cursor-pointer"><ChevronDown /> Explanations</summary>
                        <ul className="mt-2 list-disc list-inside">
                          {item.explanations.map((ex: string, i: number) => <li key={i}>{ex}</li>)}
                        </ul>
                      </details>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* video modal (optional) */}
      {videoSrc && (
        <Dialog>
          <DialogContent>
            <DialogTitle>Intro Video</DialogTitle>
            <DialogDescription asChild>
              <div>
                <video src={videoSrc} controls className="w-full h-auto mt-2" />
              </div>
            </DialogDescription>
          </DialogContent>
        </Dialog>
      )}
  
    </div>
  );
}
