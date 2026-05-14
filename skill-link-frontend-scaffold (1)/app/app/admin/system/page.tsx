'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { healthService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminSystemPage() {
  useAuthGuard(['admin']);

  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const result = await healthService.checkHealth();
        setHealth(result);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to check health');
        setHealth(null);
      } finally {
        setLoading(false);
      }
    };

    checkHealth();

    // Refresh every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">System Status</h1>
        <p className="text-slate-600 mt-2">Backend service health</p>
      </div>

      {/* Health Status */}
      <Card className="p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Backend API Status</h2>

        {loading ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-blue-600" />
            <p className="text-slate-600">Checking health...</p>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">Backend Unavailable</p>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-semibold text-green-900">Backend Operational</p>
              <p className="text-sm text-green-800">
                Status: {health?.status || 'Healthy'}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* API Information */}
      <Card className="p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-4">API Documentation</h2>
        <p className="text-slate-600 mb-4">
          Access the API documentation endpoints:
        </p>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-slate-900 mb-2">Interactive Docs</p>
            <a
              href={`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline text-sm"
            >
              {process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/docs
            </a>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-900 mb-2">OpenAPI Schema</p>
            <a
              href={`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/openapi.json`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline text-sm"
            >
              {process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/openapi.json
            </a>
          </div>
        </div>
      </Card>

      {/* Configuration */}
      <Card className="p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Configuration</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">API Base URL:</span>
            <code className="bg-slate-100 px-2 py-1 rounded text-slate-900">
              {process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}
            </code>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Environment:</span>
            <Badge>{process.env.NODE_ENV || 'development'}</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
