'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { programsService } from '@/lib/api-services';
import { Program } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Loader2, Heart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProgramsPage() {
  useAuthGuard(['job_seeker', 'student']);

  const router = useRouter();
  const pathname = usePathname();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [interested, setInterested] = useState<Set<string>>(new Set());
  const [toggling, setToggling] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [programsData, interestsData] = await Promise.all([
          programsService.getRecommendedPrograms(),
          programsService.getMyInterests(),
        ]);

        setPrograms(programsData || []);
        setInterested(new Set(interestsData.map((i) => i.program_id)));
      } catch (error) {
        console.error('Error loading programs:', error);
        toast({
          title: 'Error',
          description: 'Failed to load programs',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [toast]);

  const toggleInterest = async (programId?: string) => {
    if (!programId) {
      toast({
        title: 'Error',
        description: 'Program ID is missing. Please refresh the page.',
        variant: 'destructive',
      });
      return;
    }
    const newToggling = new Set(toggling);
    newToggling.add(programId);
    setToggling(newToggling);

    try {
      if (interested.has(programId)) {
        await programsService.removeProgramInterest(programId);
        const newInterested = new Set(interested);
        newInterested.delete(programId);
        setInterested(newInterested);
        toast({
          title: 'Removed',
          description: 'Interest removed from program',
        });
      } else {
        await programsService.markProgramInterest(programId);
        interested.add(programId);
        setInterested(new Set(interested));
        toast({
          title: 'Added',
          description: 'Program added to your interests',
        });
      }
    } catch (error) {
      console.error('Error toggling interest:', error);
      toast({
        title: 'Error',
        description: 'Failed to update interest',
        variant: 'destructive',
      });
    } finally {
      const newToggling = new Set(toggling);
      newToggling.delete(programId);
      setToggling(newToggling);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Educational Programs</h1>
        <p className="text-slate-600 mt-2">
          Explore courses and programs to develop your skills
        </p>
      </div>

      {/* Programs Grid */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading programs...</p>
        </div>
      ) : programs.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No programs available</h3>
          <p className="text-slate-600 mt-2">Check back soon for new programs</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((program, index) => {
            const p: any = (program as any)?.program ?? program;
            const pid = p?.id ?? `program-${index}`;
            return (
              <Card
                key={pid}
                className="p-6 flex flex-col hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => {
                  const base = pathname?.startsWith('/app/student') ? '/app/student/programs' : '/app/jobseeker/programs';
                  router.push(`${base}/${p.id}`);
                }}
              >
                {p?.flyer_url && (
                  <div className="mb-4">
                    <img src={p.flyer_url} alt="Program flyer" className="w-full h-40 object-cover rounded mb-3" />
                  </div>
                )}

                <div className="flex-1 mb-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{p?.title || 'Untitled Program'}</h3>

                  {p?.institution_name && <p className="text-sm text-slate-600 mb-3">{p.institution_name}</p>}

                  <p className="text-sm text-slate-600 line-clamp-3 mb-4">{p?.description || 'No description provided.'}</p>

                  {p?.duration_months && (
                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                      <span>⏱️ {p.duration_months} months</span>
                    </div>
                  )}

                  {p?.price_min !== undefined && p?.price_max !== undefined && (
                    <p className="text-sm font-medium text-slate-900 mb-3">
                      ${p.price_min.toLocaleString()} - ${p.price_max.toLocaleString()}
                    </p>
                  )}

                  {p?.skills_required && p.skills_required.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-medium text-slate-700 mb-2">Skills:</p>
                      <div className="flex flex-wrap gap-1">
                        {p.skills_required.slice(0, 3).map((skill: string, idx: number) => (
                          <Badge key={`${pid}-skill-${idx}`} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {p.skills_required.length > 3 && (
                          <Badge variant="outline" className="text-xs">+{p.skills_required.length - 3}</Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleInterest(String(p.id));
                  }}
                  disabled={toggling.has(String(p.id))}
                  variant={interested.has(String(p.id)) ? 'default' : 'outline'}
                  className={interested.has(String(p.id)) ? 'bg-red-600 hover:bg-red-700' : ''}
                >
                  {toggling.has(String(p.id)) ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Heart className={`h-4 w-4 mr-2 ${interested.has(String(p.id)) ? 'fill-current' : ''}`} />
                      {interested.has(String(p.id)) ? 'Interested' : 'Mark Interest'}
                    </>
                  )}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
