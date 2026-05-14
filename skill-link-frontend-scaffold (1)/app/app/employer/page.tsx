'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Briefcase, Users, BarChart3, Plus } from 'lucide-react';

export default function EmployerDashboard() {
  useAuthGuard(['employer']);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Employer Dashboard</h1>
        <p className="text-slate-600 mt-2">Manage your jobs and candidates</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/app/employer/jobs">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <Briefcase className="h-8 w-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Jobs</h3>
            <p className="text-sm text-slate-600 mt-1">View and manage your job postings</p>
          </Card>
        </Link>

        <Link href="/app/employer/applications">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <Users className="h-8 w-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Applications</h3>
            <p className="text-sm text-slate-600 mt-1">Review candidate applications</p>
          </Card>
        </Link>

        <Link href="/app/employer/candidates">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <BarChart3 className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Candidates</h3>
            <p className="text-sm text-slate-600 mt-1">Ranked candidate pool</p>
          </Card>
        </Link>
      </div>

      {/* Create Job Button */}
      <Link href="/app/employer/jobs/new">
        <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-5 w-5 mr-2" />
          Post a New Job
        </Button>
      </Link>

      {/* Info Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 mb-3">Active Jobs</h3>
          <p className="text-3xl font-bold text-slate-900">--</p>
          <p className="text-xs text-slate-500 mt-2">Coming soon</p>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 mb-3">Total Applications</h3>
          <p className="text-3xl font-bold text-slate-900">--</p>
          <p className="text-xs text-slate-500 mt-2">Coming soon</p>
        </Card>
      </div>
    </div>
  );
}
