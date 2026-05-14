'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { usersService } from '@/lib/api-services';
import { User } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function AdminUsersPage() {
  useAuthGuard(['admin']);

  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await usersService.getUsers(50, 0);
        setUsers(res.items || []);
        setTotal(res.total ?? null);
      } catch (e) {
        console.error('Failed to load users', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Users Management</h1>
        <p className="text-slate-600 mt-2">Manage platform users</p>
      </div>

      <Card className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-slate-600">Loading users...</p>
          </div>
        ) : (
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Users List</h3>
            <p className="text-sm text-slate-600 mb-4">Total users: {total ?? users.length}</p>

            {users.length === 0 ? (
              <p className="text-slate-600">No users found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-sm text-slate-600">
                      <th className="pb-2">Name</th>
                      <th className="pb-2">Email</th>
                      <th className="pb-2">Role</th>
                      <th className="pb-2">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-t">
                        <td className="py-3">{u.full_name}</td>
                        <td className="py-3">{u.email}</td>
                        <td className="py-3 capitalize">{u.role}</td>
                        <td className="py-3">{u.created_at ? new Date(u.created_at).toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
