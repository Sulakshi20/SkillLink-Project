"use client";

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Briefcase, BookOpen, FileText, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { analyticsService } from '@/lib/api-services';
import { Badge } from '@/components/ui/badge';
import { SkillTrendItem } from '@/lib/types';

export default function JobSeekerDashboard() {
  useAuthGuard(['job_seeker', 'student']);

  const [topSkills, setTopSkills] = useState<SkillTrendItem[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const skills = await analyticsService.getTopSkills();
        if (mounted) setTopSkills(skills || []);
      } catch (err) {
        // silent
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Job Seeker Dashboard</h1>
        <p className="text-slate-600 mt-2">Find your next opportunity</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/app/jobseeker/jobs/recommended">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <Briefcase className="h-8 w-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Recommended Jobs</h3>
            <p className="text-sm text-slate-600 mt-1">AI-matched opportunities</p>
          </Card>
        </Link>

        <Link href="/app/jobseeker/resume">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <FileText className="h-8 w-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Resume</h3>
            <p className="text-sm text-slate-600 mt-1">Upload & manage skills</p>
          </Card>
        </Link>

        <Link href="/app/jobseeker/programs">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <BookOpen className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Programs</h3>
            <p className="text-sm text-slate-600 mt-1">Explore courses</p>
          </Card>
        </Link>

        <Link href="/app/jobseeker/chat">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <MessageSquare className="h-8 w-8 text-orange-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Chat Assistant</h3>
            <p className="text-sm text-slate-600 mt-1">Get career advice</p>
          </Card>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Active Applications</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          <p className="text-xs text-slate-500 mt-2">Coming soon</p>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Profile Completion</h3>
          <div className="flex items-center mt-2">
            <p className="text-3xl font-bold text-slate-900">75%</p>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 mt-3">
            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Jobs Saved</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          <p className="text-xs text-slate-500 mt-2">Coming soon</p>
        </Card>
      </div>

      {/* Top Skills in Demand (job seeker) */}
      <div className="flex justify-center">
        <Card className="p-6 w-full max-w-3xl">
          <h2 className="text-xl font-bold text-slate-900 mb-2 text-center">Top Skills in Demand</h2>
          <p className="text-sm text-slate-600 mb-4 text-center">Skills most sought after by employers</p>

          {topSkills.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {topSkills.slice(0, 12).map((item) => (
                <div
                  key={item.skill}
                  className="flex items-center justify-between gap-3 bg-white/60 dark:bg-slate-800 border border-slate-100 rounded-full px-4 py-2 shadow-sm"
                >
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{item.skill}</span>
                  <div className="flex items-center">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-semibold">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center">No data available</p>
          )}
        </Card>
      </div>

      {/* Features Overview */}
      <Card className="p-8 bg-gradient-to-r from-blue-50 to-slate-50">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Get Started</h2>
        <ul className="space-y-3 text-slate-700">
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">1.</span>
            <span>Upload your resume to extract skills</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">2.</span>
            <span>Browse recommended jobs matched to your profile</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">3.</span>
            <span>View job match scores and apply with one click</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">4.</span>
            <span>Explore educational programs to level up your skills</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
