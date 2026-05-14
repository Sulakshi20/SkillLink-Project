"use client";

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { programsService } from '@/lib/api-services';
import { Program } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Heart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function ProgramDetailPage() {
  useAuthGuard(['job_seeker', 'student']);

  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const programId = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [interested, setInterested] = useState(false);
  const [institution, setInstitution] = useState<any | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const p = await programsService.getProgramById(programId);
        setProgram(p);
        // load institution details when available
        try {
          if (p?.institution_id) {
            const inst = await (await import('@/lib/api-services/institutions')).institutionsService.getInstitution(
              p.institution_id
            );
            setInstitution(inst);
          }
        } catch (e) {
          console.debug('Could not load institution details', e);
        }
        // check whether current user has interest
        try {
          const myInterests = await programsService.getMyInterests();
          const has = myInterests.some((i: any) => String(i.program_id) === String(programId));
          setInterested(Boolean(has));
        } catch (e) {
          // ignore
        }
      } catch (err) {
        console.error('Error loading program:', err);
        toast({ title: 'Error', description: 'Failed to load program', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [programId, toast]);

  const toggleInterest = async () => {
    if (!programId) return;
    setToggling(true);
    try {
      if (interested) {
        await programsService.removeProgramInterest(programId);
        setInterested(false);
        toast({ title: 'Removed', description: 'Interest removed' });
      } else {
        await programsService.markProgramInterest(programId);
        setInterested(true);
        toast({ title: 'Added', description: 'Program added to your interests' });
      }
    } catch (err) {
      console.error('Interest toggle failed', err);
      toast({ title: 'Error', description: 'Failed to update interest', variant: 'destructive' });
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-slate-600">Loading program...</p>
      </div>
    );
  }

  if (!program) {
    return (
      <Card className="p-12 text-center">
        <h3 className="text-lg font-semibold text-slate-900">Program not found</h3>
        <Link href="/app/jobseeker/programs">
          <Button className="mt-4 bg-blue-600 hover:bg-blue-700">Back to Programs</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Button variant="outline" onClick={() => router.back()} className="mt-1">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="grid md:grid-cols-1 gap-6">
        <div className="space-y-6">
          <Card className="p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">{program.title}</h1>
                {program.institution_name && (
                  <p className="text-lg text-slate-600 mb-2">{program.institution_name}</p>
                )}
                {institution && (
                  <div className="text-sm text-slate-600 mb-2">
                    {institution.website && (
                      <div>
                        Website: <a href={institution.website} className="text-blue-600 hover:underline" target="_blank" rel="noreferrer">{institution.website}</a>
                      </div>
                    )}
                    {institution.email && <div>Email: {institution.email}</div>}
                    {institution.phone && <div>Phone: {institution.phone}</div>}
                  </div>
                )}
              </div>

              <div className="text-right">
                {program.price_min !== undefined && program.price_max !== undefined && (
                  <div className="text-sm text-slate-700 mb-2">Price: ${program.price_min.toLocaleString()} - ${program.price_max.toLocaleString()}</div>
                )}
                {program.duration_months && <div className="text-sm text-slate-700 mb-2">Duration: {program.duration_months} months</div>}
                {program.link && (
                  <div className="mt-1">
                    <a href={program.link} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">Program Access Link</a>
                  </div>
                )}
              </div>
            </div>

            {program.flyer_url && (
              <div className="mb-4">
                <img src={program.flyer_url} alt="Program flyer" className="w-full max-h-64 object-cover rounded" />
              </div>
            )}

            <div className="mt-4 mb-4">
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{program.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2">
              {program.skills_required && program.skills_required.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {(() => {
                    const seen = new Set<string>();
                    const unique: string[] = [];
                    for (const s of program.skills_required || []) {
                      const key = (s || '').trim().toLowerCase();
                      if (!key) continue;
                      if (!seen.has(key)) {
                        seen.add(key);
                        unique.push(s.trim());
                      }
                    }
                    return unique.map((s) => <Badge key={s}>{s}</Badge>);
                  })()}
                </div>
              )}

              <div className="ml-auto">
                <Button onClick={toggleInterest} disabled={toggling} className="bg-blue-600 hover:bg-blue-700">
                  <Heart className="h-4 w-4 mr-2" /> {interested ? 'Interested' : 'Mark Interest'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
