'use client';

import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useAuthGuard(allowedRoles?: UserRole[]) {
  const { user, loading, isAuthenticated, role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // Not authenticated
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    // Role check
    if (allowedRoles && role && !allowedRoles.includes(role)) {
      router.push('/forbidden');
      return;
    }
  }, [loading, isAuthenticated, role, allowedRoles, router]);

  return { user, loading, isAuthenticated, role };
}
