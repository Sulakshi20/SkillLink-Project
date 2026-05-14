import { apiClient } from "../api-client";
import {
  Program,
  ProgramCreatePayload,
  ProgramInterest,
  ProgramInterestEnriched,
  ProgramRecommendedResponse,
} from "../types";

export const programsService = {
  /**
   * Get all programs
   */
  async getPrograms(): Promise<Program[]> {
    const response = await apiClient.get<
      Program[] | { items?: Program[]; programs?: Program[]; results?: Program[]; data?: Program[] }
    >("/api/programs");

    if (Array.isArray(response)) {
      return response;
    }

    return response.items || response.programs || response.results || response.data || [];
  },

  /**
   * ✅ Get recommended programs for logged-in user (job seeker)
   * Correct endpoint: /api/programs/recommended/me
   */
  async getRecommendedPrograms(params?: {
    job_id?: number;
    min_score?: number;
    require_skills?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Program[]> {
    const query = new URLSearchParams();

    if (params?.job_id !== undefined) query.set("job_id", String(params.job_id));
    if (params?.min_score !== undefined) query.set("min_score", String(params.min_score));
    if (params?.require_skills !== undefined) query.set("require_skills", String(params.require_skills));
    if (params?.limit !== undefined) query.set("limit", String(params.limit));
    if (params?.offset !== undefined) query.set("offset", String(params.offset));

    const qs = query.toString();
    const url = `/api/programs/recommended/me${qs ? `?${qs}` : ""}`;

    const response = await apiClient.get<ProgramRecommendedResponse>(url);

    const items = Array.isArray(response)
      ? response
      : response.items || response.programs || response.results || response.data || [];

    return items.map((item: any) => {
      const base = item?.program ?? item;
      const score = item?.score_pct ?? item?.raw_score_pct ?? item?.weighted_score_pct ?? item?.score ?? 0;
      return { ...base, score };
    });
  },

  /**
   * Get program by ID
   */
  async getProgramById(programId: string): Promise<Program> {
    return apiClient.get<Program>(`/api/programs/${programId}`);
  },

  /**
   * Create a new program (institution only)
   */
  async createProgram(data: ProgramCreatePayload): Promise<Program> {
    return apiClient.post<Program>("/api/programs", data);
  },

  /**
   * Update program
   */
  async updateProgram(programId: string, data: Partial<Program>): Promise<Program> {
    return apiClient.put<Program>(`/api/programs/${programId}`, data);
  },

  
  /**
   * Set skills for a program
   */
  async setProgramSkills(programId: string, skills: string[]): Promise<Program> {
    return apiClient.put<Program>(`/api/programs/${programId}/skills`, { skills });
  },

  /**
   * Mark interest in a program
   */
  async markProgramInterest(programId: string): Promise<ProgramInterest> {
    return apiClient.post<ProgramInterest>(`/api/programs/${programId}/interest`, {});
  },

  /**
   * Remove interest in a program
   */
  async removeProgramInterest(programId: string): Promise<void> {
    return apiClient.delete<void>(`/api/programs/${programId}/interest`);
  },

  /**
   * Get user's program interests
   */
  async getMyInterests(): Promise<ProgramInterest[]> {
    const response = await apiClient.get<
      ProgramInterest[] | { items?: ProgramInterest[]; results?: ProgramInterest[]; data?: ProgramInterest[] }
    >("/api/programs/interests/me");

    if (Array.isArray(response)) {
      return response;
    }

    return response.items || response.results || response.data || [];
  },

  /**
   * Get user's program interests with full program data
   */
  async getMyInterestsEnriched(): Promise<ProgramInterestEnriched[]> {
    return apiClient.get<ProgramInterestEnriched[]>("/api/programs/interests/me/enriched");
  },

  /**
   * Get interests for a program (institution/admin)
   */
  async getProgramInterests(programId: string): Promise<number> {
    const response = await apiClient.get<
      ProgramInterest[] | { items?: ProgramInterest[]; results?: ProgramInterest[]; data?: ProgramInterest[]; count?: number; total?: number }
    >(`/api/programs/${programId}/interests`);

    if (Array.isArray(response)) {
      return response.length;
    }

    if (typeof response.count === 'number') return response.count;
    if (typeof response.total === 'number') return response.total;

    const items = response.items || response.results || response.data || [];
    return items.length;
  },

  /**
   * Get interests list for a program with learner profiles (institution/admin)
   */
  async getProgramInterestsList(programId: string, limit = 100, offset = 0): Promise<ProgramInterest[]> {
    // sanitize programId to a numeric path segment to avoid accidental commas/extra text
    const raw = String(programId || '').trim();
    const pidMatch = raw.match(/(\d+)/);
    if (!pidMatch) return [];
    const pid = pidMatch[0];
    const url = `/api/programs/${encodeURIComponent(pid)}/interests?limit=${encodeURIComponent(String(limit))}&offset=${encodeURIComponent(String(offset))}`;

    try {
      const response = await apiClient.get<any>(url);
      // Expect response.items to be the array of interest items with `user` object
      if (Array.isArray(response)) return response;
      return response.items || response.data || response.results || [];
    } catch (err: any) {
      // If backend validation fails (422) or similar, return empty list instead of bubbling error
      const status = err?.response?.status;
      if (status === 422 || status === 400) {
        return [];
      }
      throw err;
    }
  },

  /**
   * Delete a program (institution only)
   */
  async deleteProgram(programId: string): Promise<void> {
    return apiClient.delete<void>(`/api/programs/${programId}`);
  },
  /**
   * Upload a flyer image for a program (multipart/form-data)
   */
  async uploadFlyer(programId: string, file: File): Promise<{ flyer_url?: string; flyer_path?: string }>{
    const form = new FormData();
    form.append('file', file);
    return apiClient.postFormData(`/api/programs/${programId}/flyer`, form);
  },
};
