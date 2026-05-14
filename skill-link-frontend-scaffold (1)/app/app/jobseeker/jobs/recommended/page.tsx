'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { jobsService } from '@/lib/api-services';
import { RecommendedJobItem } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { MapPin, Loader2, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function RecommendedJobsPage() {
  useAuthGuard(['job_seeker', 'student']);

  const [jobs, setJobs] = useState<RecommendedJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const result = await jobsService.getRecommendedJobs();
        setJobs(result || []);
      } catch (error) {
        console.error('Error loading recommended jobs:', error);
        toast({
          title: 'Error',
          description: 'Failed to load recommended jobs. Make sure you have uploaded your resume.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, [toast]);

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-blue-100 text-blue-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Recommended for You</h1>
        <p className="text-slate-600 mt-2">AI-matched jobs based on your skills and experience</p>
      </div>

      {/* Job Listings */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading recommendations...</p>
        </div>
      ) : jobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Zap className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No recommendations yet</h3>
          <p className="text-slate-600 mt-2">Upload your resume to get personalized job recommendations</p>
          <Link href="/app/jobseeker/resume">
            <Button className="mt-4 bg-blue-600 hover:bg-blue-700">Upload Resume</Button>
          </Link>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {jobs.map((rec) => (
            <Link key={rec.job.id} href={`/app/jobseeker/jobs/${rec.job.id}`}>
              <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-200">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{rec.job.title}</h3>
                        <p className="text-slate-600">{rec.job.company_name}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center mb-4">
                      <div className="flex items-center gap-1 text-slate-600 text-sm">
                        <MapPin className="h-4 w-4" />
                        {rec.job.location}
                      </div>
                      <Badge variant="outline">{rec.job.employment_type}</Badge>
                    </div>

                    {rec.job.salary_visible && rec.job.salary_min && rec.job.salary_max && (
                      <p className="text-sm font-medium text-slate-900 mb-3">
                        ${rec.job.salary_min.toLocaleString()} - ${rec.job.salary_max.toLocaleString()}
                      </p>
                    )}

                    {rec.job.description && (
                      <p className="text-sm text-slate-600 line-clamp-2 mb-3">{rec.job.description}</p>
                    )}

                    {rec.job.skills && rec.job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {rec.job.skills.slice(0, 3).map((skill) => (
                          <Badge key={skill} className="bg-blue-100 text-blue-800">
                            {skill}
                          </Badge>
                        ))}
                        {rec.job.skills.length > 3 && (
                          <Badge variant="outline">+{rec.job.skills.length - 3}</Badge>
                        )}
                      </div>
                    )}

                    {rec.matched_skills && rec.matched_skills.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-medium text-slate-700 mb-1">Matched skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {rec.matched_skills.map((skill) => (
                            <Badge key={skill} className="bg-green-100 text-green-800">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {rec.missing_skills && rec.missing_skills.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-medium text-slate-700 mb-1">Missing skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {rec.missing_skills.map((skill) => (
                            <Badge key={skill} className="bg-red-100 text-red-800">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {rec.explanations && rec.explanations.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-medium text-slate-700 mb-1">Why this match:</p>
                        <ul className="text-xs text-slate-600 list-disc pl-4 space-y-1">
                          {rec.explanations.map((item, index) => (
                            <li key={`${rec.job.id}-exp-${index}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Match Scores */}
                  <div className="flex flex-col gap-2 min-w-max">
                    <div className="text-center">
                      <Badge className={`${getMatchColor(rec.score_pct)} text-lg px-3 py-1`}>
                        {rec.score_pct}%
                      </Badge>
                      <p className="text-xs text-slate-600 mt-1">Overall Match</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-900">{rec.skill_score_pct}%</p>
                        <p className="text-xs text-slate-600">Skills</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-900">{rec.semantic_score_pct}%</p>
                        <p className="text-xs text-slate-600">Semantic</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
