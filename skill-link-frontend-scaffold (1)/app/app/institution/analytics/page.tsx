'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useEffect, useState } from 'react';
import { programsService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { BarChart3, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function InstitutionAnalyticsPage() {
  useAuthGuard(['institution']);

  const [loading, setLoading] = useState(true);
  const [programCount, setProgramCount] = useState(0);
  const [totalInterests, setTotalInterests] = useState(0);
  const [topPrograms, setTopPrograms] = useState<Array<{ id: string; title: string; count: number }>>([]);
  const { toast } = useToast();

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const programs = await programsService.getPrograms();
        setProgramCount(programs.length);

        const interestCounts = await Promise.all(
          programs.map((program) => programsService.getProgramInterests(program.id))
        );

        const total = interestCounts.reduce((sum, count) => sum + count, 0);
        setTotalInterests(total);
        // Build top programs by interest count
        const list = programs.map((p, i) => ({ id: String(p.id), title: p.title || 'Untitled', count: interestCounts[i] || 0 }));
        list.sort((a, b) => b.count - a.count);
        setTopPrograms(list.slice(0, 8));
      } catch (error) {
        console.error('Error loading institution analytics:', error);
        toast({
          title: 'Error',
          description: 'Failed to load analytics',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [toast]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-600 mt-2">View your program analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6">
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
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Total Interests</h3>
          {loading ? (
            <div className="flex items-center gap-2 mt-2 text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading</span>
            </div>
          ) : (
            <p className="text-3xl font-bold text-slate-900 mt-2">{totalInterests}</p>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-medium text-slate-600">Enrollments</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          <p className="text-xs text-slate-500 mt-2">Coming soon</p>
        </Card>
      </div>

      {/* Top programs by interest */}
      <Card className="p-6">
        <h3 className="text-sm font-medium text-slate-600">Top Programs by Interested Learners</h3>
        {loading ? (
          <div className="flex items-center gap-2 mt-2 text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading</span>
          </div>
        ) : topPrograms.length === 0 ? (
          <p className="text-sm text-slate-500 mt-2">No interests recorded yet — encourage learners to opt in.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {topPrograms.map((p) => (
              <li key={p.id} className="flex justify-between items-center">
                <div>
                  <a href={`/app/institution/programs/${p.id}`} className="font-medium text-slate-900 hover:underline">{p.title}</a>
                  <p className="text-xs text-slate-500">Program ID: {p.id}</p>
                </div>
                <div className="text-lg font-bold text-slate-900">{p.count}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
