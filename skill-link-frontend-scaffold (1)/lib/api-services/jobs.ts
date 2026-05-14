import { apiClient } from '../api-client';
import { Job, RecommendedJobItem, RecommendedJobsResponse, JobCreatePayload, JobMatchResponse } from '../types';

export interface JobsListParams {
  query?: string;
  location?: string;
  employment_type?: string;
  limit?: number;
  offset?: number;
}

export const jobsService = {
  /**
   * Get all jobs with optional filters
   */
  async getJobs(params?: JobsListParams): Promise<{ jobs: Job[]; total: number }> {
    const res = await apiClient.get<any>('/api/jobs/', { params });

    // Normalize possible backend response shapes:
    // { jobs: [...], total }, { items: [...] }, or plain array [...]
    let jobs: Job[] = [];
    let total = 0;

    if (Array.isArray(res)) {
      jobs = res;
    } else if (res?.jobs) {
      jobs = res.jobs;
      total = res.total ?? res.count ?? jobs.length;
    } else if (res?.items) {
      // items may be an array of Job or objects wrapping a `job` field
      if (res.items.length > 0 && res.items[0].job) {
        jobs = res.items.map((it: any) => it.job);
      } else {
        jobs = res.items;
      }
      total = res.total ?? res.count ?? jobs.length;
    } else if (res?.data && Array.isArray(res.data)) {
      jobs = res.data;
      total = res.total ?? res.count ?? jobs.length;
    } else {
      // Fallback: attempt to find a jobs-like key
      const possible = res?.results || res?.data || res;
      if (Array.isArray(possible)) {
        jobs = possible;
        total = jobs.length;
      }
    }

    // Ensure id is string for UI keys
    jobs = jobs.map((j: any) => ({ ...j, id: String(j.id) }));

    return { jobs, total };
  },

  /**
   * Get job by ID
   */
  async getJobById(jobId: string): Promise<Job> {
    return apiClient.get<Job>(`/api/jobs/${jobId}`);
  },

  /**
   * Create a new job (employer only)
   */
  async createJob(data: JobCreatePayload): Promise<Job> {
    return apiClient.post<Job>('/api/jobs/', data);
  },

  /**
   * Update job (employer only)
   */
  async updateJob(jobId: string, data: Partial<JobCreatePayload>): Promise<Job> {
    return apiClient.put<Job>(`/api/jobs/${jobId}`, data);
  },

  /**
   * Set skills for a job
   */
  async setJobSkills(jobId: string, skills: string[]): Promise<Job> {
    return apiClient.put<Job>(`/api/jobs/${jobId}/skills`, { skills });
  },

  /**
   * Refresh/auto-detect skills for a job
   */
  async refreshJobSkills(jobId: string): Promise<Job> {
    return apiClient.post<Job>(`/api/jobs/${jobId}/skills/refresh`, {});
  },

  /**
   * Get recommended jobs for current job seeker
   */
  async getRecommendedJobs(params?: {
    limit?: number;
    min_score?: number;
    require_skills?: boolean;
  }): Promise<RecommendedJobItem[]> {
    const query = new URLSearchParams();

    const limit = params?.limit ?? 10;
    const minScore = params?.min_score ?? 0;
    const requireSkills = params?.require_skills ?? true;

    query.set('limit', String(limit));
    query.set('min_score', String(minScore));
    query.set('require_skills', String(requireSkills));

    const url = `/api/jobs/recommended/me?${query.toString()}`;
    const response = await apiClient.get<RecommendedJobsResponse | RecommendedJobItem[]>(url);

    if (Array.isArray(response)) {
      return response;
    }

    return response.items || [];
  },

  /**
   * Get jobs belonging to the current authenticated employer.
   * Tries several common endpoint shapes and falls back to the general list.
   */
  async getMyJobs(params?: JobsListParams): Promise<{ jobs: Job[]; total: number }> {
    // enforce server-side limit (backend allows max 100)
    const safeParams: JobsListParams = { ...(params || {}) };
    if (safeParams.limit && safeParams.limit > 100) safeParams.limit = 100;

    // Try the most specific employer endpoint first, then fall back to listing with owner filters
    const endpoints: Array<{ path: string; params?: any }> = [
      { path: '/api/employer/jobs', params: safeParams },
      { path: '/api/jobs/', params: { ...safeParams, owner: 'me' } },
      { path: '/api/jobs/', params: { ...safeParams, created_by: 'me' } },
      { path: '/api/jobs/', params: safeParams },
    ];

    for (const ep of endpoints) {
      try {
        const res = await apiClient.get<any>(ep.path, { params: ep.params });
        // reuse getJobs normalization by calling internal getJobs if ep is the generic '/api/jobs/' shape
        // Normalize similarly to getJobs
        let jobs: Job[] = [];
        if (Array.isArray(res)) {
          jobs = res;
        } else if (res?.jobs) {
          jobs = res.jobs;
        } else if (res?.items) {
          jobs = res.items.map((it: any) => (it.job ? it.job : it));
        } else if (res?.data && Array.isArray(res.data)) {
          jobs = res.data;
        } else {
          const possible = res?.results || res?.data || res;
          if (Array.isArray(possible)) jobs = possible;
        }

        jobs = jobs.map((j: any) => ({ ...j, id: String(j.id) }));

        return { jobs, total: (res?.total ?? res?.count ?? jobs.length) };
      } catch (err) {
        // try next endpoint
        continue;
      }
    }

    // Fallback: call the general list and return only jobs that match company_name of the user will be handled at page level
    return this.getJobs(params);
  },

  /**
   * Get match score for a specific job
   */
  async getJobMatch(jobId: string): Promise<JobMatchResponse> {
    return apiClient.get<JobMatchResponse>(`/api/jobs/${jobId}/match/me`);
  },

  /**
   * Delete a job by ID (employer only)
   */
  async deleteJob(jobId: string): Promise<{ message?: string }> {
    return apiClient.delete<{ message?: string }>(`/api/jobs/${jobId}`);
  },
};
