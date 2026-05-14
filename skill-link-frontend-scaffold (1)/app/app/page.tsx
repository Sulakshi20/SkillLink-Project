'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AppPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push('/auth/login');
      return;
    }

    // Smart redirect based on role
    const roleRoutes: Record<string, string> = {
      job_seeker: '/app/jobseeker',
      student: '/app/student',
      employer: '/app/employer',
      institution: '/app/institution',
      admin: '/app/admin',
    };

    const targetRoute = roleRoutes[user.role];
    if (targetRoute) {
      router.push(targetRoute);
    }
  }, [user, loading, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Redirecting...</p>
      </div>
    </div>
  );
}
