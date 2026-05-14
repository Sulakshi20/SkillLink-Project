'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { GraduationCap, BarChart3, Plus, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { programsService } from '@/lib/api-services';
import { useToast } from '@/hooks/use-toast';

export default function InstitutionDashboard() {
  useAuthGuard(['institution']);

  const [loading, setLoading] = useState(true);
  const [programCount, setProgramCount] = useState(0);
  const [interestedLearners, setInterestedLearners] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const programs = await programsService.getPrograms();
        setProgramCount(programs.length);

        const counts = await Promise.all(
          programs.map((p) => programsService.getProgramInterests(p.id))
        );
        const total = counts.reduce((s, c) => s + (c || 0), 0);
        setInterestedLearners(total);
      } catch (e) {
        console.error('Failed to load institution summary', e);
        toast({ title: 'Error', description: 'Failed to load institution summary', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [toast]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Institution Dashboard</h1>
        <p className="text-slate-600 mt-2">Manage your educational programs</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 hover:shadow-lg transition-shadow">
          <Link href="/app/institution/programs" className="block">
            <GraduationCap className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Programs</h3>
            <p className="text-sm text-slate-600 mt-1">View and manage your programs</p>
          </Link>
          <div className="mt-4 flex justify-center">
            <Link href="/app/institution/programs/new">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-5 w-5 mr-2" />
                Create Program
              </Button>
            </Link>
          </div>
        </Card>

        <Link href="/app/institution/analytics">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <BarChart3 className="h-8 w-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Analytics</h3>
            <p className="text-sm text-slate-600 mt-1">View program analytics</p>
          </Card>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Active Programs</h3>
          {loading ? (
            <div className="flex items-center gap-2 mt-2 text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading</span>
            </div>
          ) : (
            <p className="text-3xl font-bold text-slate-900 mt-2">{programCount}</p>
          )}
          <p className="text-xs text-slate-500 mt-2">View and edit your active programs</p>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Interested Learners</h3>
          {loading ? (
            <div className="flex items-center gap-2 mt-2 text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading</span>
            </div>
          ) : (
            <p className="text-3xl font-bold text-slate-900 mt-2">{interestedLearners}</p>
          )}
          <p className="text-xs text-slate-500 mt-2">Click Programs to view interested learners per program</p>
        </Card>
      </div>
    </div>
  );
}
