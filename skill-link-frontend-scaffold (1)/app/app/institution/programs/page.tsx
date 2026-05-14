'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { programsService } from '@/lib/api-services';
import { Program } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, Loader2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function InstitutionProgramsPage() {
  useAuthGuard(['institution']);

  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [interestCounts, setInterestCounts] = useState<Record<string, number>>({});
  const [loadingInterests, setLoadingInterests] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadPrograms = async () => {
      try {
        const result = await programsService.getPrograms();
        setPrograms(result || []);

        setLoadingInterests(true);
        const counts = await Promise.all(
          (result || []).map(async (program) => {
            const count = await programsService.getProgramInterests(program.id);
            return [program.id, count] as const;
          })
        );
        setInterestCounts(Object.fromEntries(counts));
      } catch (error) {
        console.error('Error loading programs:', error);
        const err: any = error;
        if (err?.response) {
          const status = err.response.status;
          if (status === 401) {
            toast({ title: 'Unauthorized', description: 'Please sign in as an institution to manage programs.', variant: 'destructive' });
          } else if (status === 403) {
            toast({ title: 'Forbidden', description: 'You do not have permission to view institution programs.', variant: 'destructive' });
          } else if (status === 404) {
            toast({ title: 'Not found', description: 'Programs endpoint not found on the server.', variant: 'destructive' });
          } else {
            toast({ title: `Error ${status}`, description: String(err.response?.data || err.message || 'Failed to load programs'), variant: 'destructive' });
          }
        } else {
          toast({ title: 'Network error', description: 'Cannot reach backend API. Check backend is running and CORS is configured for localhost:3000.', variant: 'destructive' });
        }
      } finally {
        setLoadingInterests(false);
        setLoading(false);
      }
    };

    loadPrograms();
  }, [toast]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Programs</h1>
          <p className="text-slate-600 mt-2">Manage your educational programs</p>
        </div>
        <Link href="/app/institution/programs/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-5 w-5 mr-2" />
            Create Program
          </Button>
        </Link>
      </div>

      {/* Programs List */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading programs...</p>
        </div>
      ) : programs.length === 0 ? (
        <Card className="p-12 text-center">
          <GraduationCap className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No programs created yet</h3>
          <p className="text-slate-600 mt-2">Create your first program to get started</p>
          <Link href="/app/institution/programs/new">
            <Button className="mt-4 bg-blue-600 hover:bg-blue-700">Create Your First Program</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(programs || []).map((program) => (
            <div key={program.id}>
              <Card className="p-6 hover:shadow-lg transition-shadow h-full flex flex-col">
                <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-2">
                  {program.title}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">
                  {program.description || 'No description provided.'}
                </p>
                {program.duration_months && (
                  <p className="text-xs text-slate-500 mb-3">⏱️ {program.duration_months} months</p>
                )}
                <p className="text-xs text-slate-500 mb-3">
                  Interests: {loadingInterests ? 'Loading...' : (interestCounts[program.id] ?? 0)}
                </p>
                <div className="mt-auto flex gap-2">
                  <Link href={`/app/institution/programs/${program.id}`}>
                    <Button variant="outline">View</Button>
                  </Link>
                  <button
                    className="px-3 py-1 bg-red-600 text-white rounded"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (!confirm(`Delete program "${program.title}"? This action cannot be undone.`)) return;
                      try {
                        await programsService.deleteProgram(String(program.id));
                        setPrograms((prev) => prev.filter((p) => p.id !== program.id));
                        toast({ title: 'Deleted', description: 'Program removed', variant: 'success' });
                      } catch (err: any) {
                        console.error('Failed to delete program', err);
                        toast({ title: 'Error', description: 'Failed to delete program', variant: 'destructive' });
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
