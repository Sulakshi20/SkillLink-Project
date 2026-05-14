'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { jobsService, applicationsService } from '@/lib/api-services';
import { Job, JobMatchResponse } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Briefcase, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function JobDetailPage() {
  useAuthGuard(['job_seeker', 'student']);

  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const jobId = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [match, setMatch] = useState<JobMatchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [jobData, matchData] = await Promise.all([
          jobsService.getJobById(jobId),
          jobsService.getJobMatch(jobId),
        ]);
        setJob(jobData);
        setMatch(matchData);
        // Check whether the current user already applied to this job
        try {
          const myApps = await applicationsService.getApplications();
          const already = myApps.some((a: any) => {
            const appJobId = a?.job?.id ?? a?.job_id ?? a?.job;
            return String(appJobId) === String(jobId);
          });
          if (already) setApplied(true);
        } catch (err) {
          console.debug('Could not check existing applications', err);
        }
      } catch (error) {
        console.error('Error loading job:', error);
        toast({
          title: 'Error',
          description: 'Failed to load job details',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [jobId, toast]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await applicationsService.applyForJob(jobId);
      setApplied(true);
      toast({
        title: 'Success',
        description: 'Your application has been submitted',
      });
    } catch (error: any) {
      console.error('Error applying:', error);
      // If backend returns 409 (conflict) treat as already-applied and mark UI accordingly
      if (error?.response?.status === 409) {
        setApplied(true);
        toast({
          title: 'Already Applied',
          description: error.response?.data?.detail || 'You have already applied to this job',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: error.response?.data?.detail || 'Failed to submit application',
          variant: 'destructive',
        });
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-slate-600">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <Card className="p-12 text-center">
        <h3 className="text-lg font-semibold text-slate-900">Job not found</h3>
        <Link href="/app/jobseeker/jobs">
          <Button className="mt-4 bg-blue-600 hover:bg-blue-700">Back to Jobs</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mt-1"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Job Header */}
          <Card className="p-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{job.title}</h1>
            <p className="text-lg text-slate-600 mb-4">{job.company_name}</p>

            <div className="flex flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="h-5 w-5" />
                {job.location}
              </div>
              <Badge>{job.employment_type}</Badge>
            </div>

            {job.salary_visible && job.salary_min && job.salary_max && (
              <p className="text-2xl font-bold text-slate-900 mb-6">
                ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}
              </p>
            )}

            {applied ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">Application Submitted</p>
                  <p className="text-sm text-green-800">We'll notify you when there's an update</p>
                </div>
              </div>
            ) : (
              <Button
                onClick={handleApply}
                disabled={applying}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                {applying ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Applying...
                  </>
                ) : (
                  'Apply Now'
                )}
              </Button>
            )}
          </Card>

          {/* Description */}
          <Card className="p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Job Description</h2>
            <div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-wrap">
              {job.description}
            </div>
          </Card>

          {/* Skills */}
          {job.skills && job.skills.length > 0 && (
            <Card className="p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <Badge key={skill} className="bg-blue-100 text-blue-800">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar - Match Score */}
        {match && (
          <div className="space-y-4">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-slate-50">
              <h3 className="font-bold text-slate-900 mb-4">Your Match</h3>

              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {typeof match.match_score === 'number' && isFinite(match.match_score) ? `${(match.match_score * 100).toFixed(2)}%` : '—'}
                </div>
                <p className="text-slate-600">Overall Match Score</p>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-medium text-slate-900">Skill Match</p>
                    <p className="text-sm font-bold text-slate-900">{typeof match.skill_match === 'number' && isFinite(match.skill_match) ? `${(match.skill_match * 100).toFixed(2)}%` : '—'}</p>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: typeof match.skill_match === 'number' && isFinite(match.skill_match) ? `${Math.min(Math.max(match.skill_match * 100, 0), 100)}%` : '0%' }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-medium text-slate-900">Semantic Match</p>
                    <p className="text-sm font-bold text-slate-900">{typeof match.semantic_match === 'number' && isFinite(match.semantic_match) ? `${(match.semantic_match * 100).toFixed(2)}%` : '—'}</p>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: typeof match.semantic_match === 'number' && isFinite(match.semantic_match) ? `${Math.min(Math.max(match.semantic_match * 100, 0), 100)}%` : '0%' }}
                    ></div>
                  </div>
                </div>
              </div>

              {match.missing_skills && match.missing_skills.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-xs font-medium text-slate-900 mb-3">Skills to Develop:</p>
                  <div className="flex flex-wrap gap-2">
                    {match.missing_skills.map((skill) => (
                      <Badge key={skill} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
