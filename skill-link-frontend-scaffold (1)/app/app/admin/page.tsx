'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { analyticsService } from '@/lib/api-services';
import { AnalyticsMetrics } from '@/lib/types';
import { Card } from '@/components/ui/card';
import Link from 'next/link';
import { Briefcase, Users, FileText, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  useAuthGuard(['admin']);

  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const data = await analyticsService.getMetrics();
        setMetrics(data);
      } catch (error) {
        console.error('Error loading metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600 mt-2">Platform overview and management</p>
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/app/admin/analytics">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <Briefcase className="h-8 w-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Analytics</h3>
            <p className="text-sm text-slate-600 mt-1">Market trends</p>
          </Card>
        </Link>

        <Link href="/app/admin/users">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <Users className="h-8 w-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Users</h3>
            <p className="text-sm text-slate-600 mt-1">Manage accounts</p>
          </Card>
        </Link>

        <Link href="/app/admin/system">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
            <FileText className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-slate-900">System</h3>
            <p className="text-sm text-slate-600 mt-1">System status</p>
          </Card>
        </Link>
      </div>

      {/* Metrics */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading metrics...</p>
        </div>
      ) : metrics ? (
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="p-6">
            <h3 className="text-sm font-medium text-slate-600">Total Users</h3>
            <p className="text-3xl font-bold text-slate-900 mt-2">{metrics.total_users}</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-medium text-slate-600">Total Jobs</h3>
            <p className="text-3xl font-bold text-slate-900 mt-2">{metrics.total_jobs}</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-medium text-slate-600">Total Applications</h3>
            <p className="text-3xl font-bold text-slate-900 mt-2">{metrics.total_applications}</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-medium text-slate-600">Total Programs</h3>
            <p className="text-3xl font-bold text-slate-900 mt-2">{metrics.total_programs}</p>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
