'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiClient } from '@/lib/api-client';
import { jobsService } from '@/lib/api-services';
import { Job } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { MapPin, Briefcase, Loader2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EmployerJobsPage() {
  useAuthGuard(['employer']);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const { role } = useAuth();
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const token = apiClient.getToken();
        if (process.env.NODE_ENV !== 'production') {
          console.log('EmployerJobsPage: role=', role, 'auth token present=', !!token);
        }

        // For employers, request only their jobs when possible
        const result = await jobsService.getMyJobs({ limit: 100 });

        if (process.env.NODE_ENV !== 'production') {
          console.log('jobsService.getJobs response:', result);
        }

        setJobs(result.jobs || []);
      } catch (error: any) {
        console.error('Error loading jobs:', error);
        const status = error?.response?.status;
        const data = error?.response?.data;

        if (process.env.NODE_ENV !== 'production') {
          console.log('jobs load error status:', status, 'data:', data);
        }

        // no debug UI in production; keep console logs only

        if (status === 401 || status === 403) {
          toast({
            title: "You don't have access",
            description: 'You are not authorized to view jobs. Please login.',
            variant: 'destructive',
          });
        } else if (status === 405) {
          toast({
            title: 'Method not allowed',
            description: 'Backend does not allow this request. Check API endpoints.',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Error',
            description: 'Failed to load jobs',
            variant: 'destructive',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, [toast, role]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Jobs</h1>
          <p className="text-slate-600 mt-2">Manage your job postings</p>
        </div>
        <Link href="/app/employer/jobs/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-5 w-5 mr-2" />
            Post Job
          </Button>
        </Link>
      </div>

      {/* Jobs List */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No jobs posted yet</h3>
          <p className="text-slate-600 mt-2">Create your first job posting to get started</p>
          <Link href="/app/employer/jobs/new">
            <Button className="mt-4 bg-blue-600 hover:bg-blue-700">Post Your First Job</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id}>
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <Link href={`/app/employer/jobs/${job.id}`} className="block">
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">{job.title}</h3>

                      <div className="flex flex-wrap gap-2 items-center mb-3">
                        <div className="flex items-center gap-1 text-slate-600 text-sm">
                          <MapPin className="h-4 w-4" />
                          {job.location}
                        </div>
                        <Badge variant="outline">{job.employment_type}</Badge>
                      </div>

                      {job.description && (
                        <p className="text-sm text-slate-600 line-clamp-1 mb-3">{job.description}</p>
                      )}

                      {job.skills && job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {job.skills.slice(0, 3).map((skill) => (
                            <Badge key={skill} className="bg-blue-100 text-blue-800">
                              {skill}
                            </Badge>
                          ))}
                          {job.skills.length > 3 && (
                            <Badge variant="outline">+{job.skills.length - 3}</Badge>
                          )}
                        </div>
                      )}
                    </Link>
                  </div>

                  <div className="flex flex-col items-end gap-2 ml-4">
                    <Link href={`/app/employer/jobs/${job.id}`}>
                      <Button variant="outline" className="bg-transparent">Edit</Button>
                    </Link>
                    <Button
                      variant="destructive"
                      className="ml-4"
                      disabled={deletingIds.includes(job.id)}
                      onClick={async (e) => {
                        e.stopPropagation();
                        const confirmDelete = window.confirm('Delete this job? This action cannot be undone.');
                        if (!confirmDelete) return;

                        try {
                          setDeletingIds((prev) => [...prev, job.id]);
                          await jobsService.deleteJob(job.id);
                          setJobs((prev) => prev.filter((j) => j.id !== job.id));
                          toast({ title: 'Deleted', description: 'Job deleted successfully.' });
                        } catch (err: any) {
                          console.error('Failed to delete job:', err);
                          const status = err?.response?.status;
                          if (status === 409) {
                            toast({
                              title: 'Cannot delete job',
                              description: 'Cannot delete job because there are existing applications. Remove applications first or use force-delete.',
                              variant: 'destructive',
                            });
                          } else if (status === 403) {
                            toast({ title: 'Forbidden', description: 'You do not have permission to delete this job.', variant: 'destructive' });
                          } else if (status === 401) {
                            toast({ title: 'Unauthorized', description: 'Please sign in again to continue.', variant: 'destructive' });
                          } else {
                            toast({ title: 'Error', description: err?.response?.data?.detail || 'Failed to delete job', variant: 'destructive' });
                          }
                        } finally {
                          setDeletingIds((prev) => prev.filter((id) => id !== job.id));
                        }
                      }}
                    >
                      {deletingIds.includes(job.id) ? (
                        <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Deleting...</span>
                      ) : (
                        'Delete'
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* end jobs list */}
    </div>
  );
}
