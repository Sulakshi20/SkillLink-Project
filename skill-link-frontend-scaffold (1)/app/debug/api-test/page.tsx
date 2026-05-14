"use client";

import { useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { jobsService, applicationsService } from '@/lib/api-services';

export default function ApiTestPage() {
  const [jobId, setJobId] = useState('');
  const [output, setOutput] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runGetApplicationsForJob = async () => {
    setLoading(true);
    setOutput(null);
    try {
      const res = await applicationsService.getApplicationsForJob(jobId);
      console.log('GET applications for job result:', res);
      setOutput({ ok: true, data: res });
    } catch (err: any) {
      console.error('GET applications error:', err);
      setOutput({ ok: false, error: serializeErr(err) });
    } finally {
      setLoading(false);
    }
  };

  const runDeleteJob = async () => {
    setLoading(true);
    setOutput(null);
    try {
      const res = await jobsService.deleteJob(jobId);
      console.log('DELETE job result:', res);
      setOutput({ ok: true, data: res });
    } catch (err: any) {
      console.error('DELETE job error:', err);
      setOutput({ ok: false, error: serializeErr(err) });
    } finally {
      setLoading(false);
    }
  };

  const runRawGet = async () => {
    setLoading(true);
    setOutput(null);
    try {
      const res = await apiClient.get(`/api/applications/job/${jobId}`);
      console.log('RAW GET:', res);
      setOutput({ ok: true, data: res });
    } catch (err: any) {
      console.error('RAW GET error:', err);
      setOutput({ ok: false, error: serializeErr(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">API Test</h2>

      <div className="mb-4">
        <label className="block text-sm text-slate-700 mb-1">Job ID</label>
        <input value={jobId} onChange={(e) => setJobId(e.target.value)} className="border px-3 py-2 w-full" />
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={runGetApplicationsForJob} disabled={loading || !jobId} className="px-4 py-2 bg-blue-600 text-white rounded">Get Applications (service)</button>
        <button onClick={runRawGet} disabled={loading || !jobId} className="px-4 py-2 bg-indigo-600 text-white rounded">Raw GET /api/applications/job/{jobId}</button>
        <button onClick={runDeleteJob} disabled={loading || !jobId} className="px-4 py-2 bg-red-600 text-white rounded">DELETE Job (service)</button>
      </div>

      <div className="bg-slate-50 p-4 rounded">
        <h3 className="font-semibold mb-2">Output</h3>
        <pre className="text-sm max-h-96 overflow-auto">{JSON.stringify(output, null, 2)}</pre>
      </div>
    </div>
  );
}

function serializeErr(err: any) {
  try {
    if (!err) return null;
    return {
      message: err.message,
      configUrl: err?.config?.url,
      status: err?.response?.status,
      data: err?.response?.data,
      isAxios: !!err.isAxiosError,
    };
  } catch (e) {
    return { message: String(err) };
  }
}
