"use client";

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { Card } from '@/components/ui/card';
import Link from 'next/link';
import { BookOpen, MessageSquare, FileText, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { programsService, analyticsService } from '@/lib/api-services';
import { Badge } from '@/components/ui/badge';
import { SkillTrendItem } from '@/lib/types';
import { studentInterestsService } from '@/lib/api-services';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function StudentDashboard() {
  useAuthGuard(['student']);

  const [recommendedPrograms, setRecommendedPrograms] = useState<any[]>([]);
  const [topSkills, setTopSkills] = useState<SkillTrendItem[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadInterests = async () => {
      try {
        const list = await studentInterestsService.getMyInterests();
        if (mounted) setInterests(list || []);
      } catch (e) {
        // ignore
      }
    };
    loadInterests();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const progs = await programsService.getRecommendedPrograms();
        const list = Array.isArray(progs) ? progs : progs?.programs || [];
        if (mounted) setRecommendedPrograms(list || []);
      } catch (e) {
        // ignore
      }

      try {
        const skills = await analyticsService.getTopSkills();
        if (mounted) setTopSkills(skills || []);
      } catch (e) {
        // ignore
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="text-slate-600 mt-2">Welcome back — curated programs and learning paths for students.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/app/student/programs">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <BookOpen className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Programs</h3>
            <p className="text-sm text-slate-600 mt-1">Explore courses & scholarships</p>
          </Card>
        </Link>

        <Link href="/app/student/chat">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <MessageSquare className="h-8 w-8 text-orange-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Chat Assistant</h3>
            <p className="text-sm text-slate-600 mt-1">Get study & career advice</p>
          </Card>
        </Link>

        <Link href="/app/student/resume">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <FileText className="h-8 w-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Resume</h3>
            <p className="text-sm text-slate-600 mt-1">Upload your CV to get tailored program suggestions</p>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Recommended Programs</h2>
          {recommendedPrograms.length > 0 ? (
            <ul className="space-y-3">
              {recommendedPrograms.slice(0, 8).map((p) => (
                <li key={p.id} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{p.title}</div>
                    <div className="text-xs text-slate-500">{p.institution_name}</div>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">{Math.round(p.score || 0)}%</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-600">No recommendations yet — upload a resume to get personalized suggestions.</p>
          )}
        </Card>

        <Card className="p-6">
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

      <div className="mt-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Your Interests</h2>
          <p className="text-sm text-slate-600 mb-3">Add topics you're interested in to get program recommendations.</p>

          <div className="flex gap-2 items-center mb-4">
            <Input value={newInterest} onChange={(e) => setNewInterest(e.target.value)} placeholder="Add an interest (e.g. Data Science)" />
            <Button onClick={async () => {
              const val = newInterest.trim();
              if (!val) return;
              try {
                await studentInterestsService.addInterest(val);
                setInterests((s) => Array.from(new Set([val, ...s])));
                setNewInterest('');
              } catch (e) {
                console.error('Failed to add interest', e);
              }
            }}>Add</Button>
          </div>

          {interests.length === 0 ? (
            <p className="text-slate-600">No interests yet — add some to personalize recommendations.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {interests.map((it) => (
                <Badge key={it} className="flex items-center gap-2">
                  <span>{it}</span>
                  <button
                    onClick={async () => {
                      try {
                        await studentInterestsService.deleteInterest(it);
                        setInterests((s) => s.filter((x) => x !== it));
                      } catch (e) {
                        console.error('Failed to delete interest', e);
                      }
                    }}
                    className="ml-2 text-xs text-red-600"
                    aria-label={`Remove ${it}`}
                  >
                    ✕
                  </button>
                </Badge>
              ))}
            </div>
          )}

        </Card>
      </div>
    </div>
  );
}
