'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { jobsService } from '@/lib/api-services';
import { Job } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, Briefcase, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function JobsPage() {
  useAuthGuard(['job_seeker', 'student']);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const { toast } = useToast();

  const loadJobs = async () => {
    setLoading(true);
    try {
      const result = await jobsService.getJobs({
        query: query || undefined,
        location: location || undefined,
        employment_type: type || undefined,
        limit: 20,
        offset: 0,
      });
      setJobs(result.jobs || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
      toast({
        title: 'Error',
        description: 'Failed to load jobs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadJobs();
    }, 500);
    return () => clearTimeout(timer);
  }, [query, location, type]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Browse Jobs</h1>
        <p className="text-slate-600 mt-2">Search and apply for job opportunities</p>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Job title or keyword..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Location</label>
            <Input
              placeholder="City, country..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            >
              <option value="">All Types</option>
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="temporary">Temporary</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Job Listings */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No jobs found</h3>
          <p className="text-slate-600 mt-2">Try adjusting your search filters</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {jobs.map((job) => (
            <Link key={job.id} href={`/app/jobseeker/jobs/${job.id}`}>
              <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{job.title}</h3>
                    <p className="text-slate-600 mb-3">{job.company_name}</p>

                    <div className="flex flex-wrap gap-2 items-center mb-3">
                      <div className="flex items-center gap-1 text-slate-600 text-sm">
                        <MapPin className="h-4 w-4" />
                        {job.location}
                      </div>
                      <Badge variant="outline">{job.employment_type}</Badge>
                    </div>

                    {job.salary_visible && job.salary_min && job.salary_max && (
                      <p className="text-sm font-medium text-slate-900">
                        ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}
                      </p>
                    )}

                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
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
                  </div>

                  <Button className="ml-4 bg-blue-600 hover:bg-blue-700">View</Button>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
