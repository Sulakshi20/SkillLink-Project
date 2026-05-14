'use client';

import { useAuth } from '@/lib/auth-context';
import { Badge } from '@/components/ui/badge';

export function AppHeader() {
  const { user } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back!</h1>
        <p className="text-sm text-slate-600">{user?.email}</p>
      </div>
      <div className="flex items-center gap-3">
        <Badge className="bg-blue-100 text-blue-800 capitalize">
          {user?.role?.replace('_', ' ')}
        </Badge>
      </div>
    </header>
  );
}
