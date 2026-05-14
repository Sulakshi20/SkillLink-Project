import { apiClient } from '../api-client';
import { Application, ResumeSkills, SalaryPredictionRequest, SalaryPredictionResponse, Notification, ChatbotResponse, AnalyticsMetrics, SkillTrendItem, EmploymentTypeTrend, User } from '../types';

/**
 * Applications Service
 */
export const applicationsService = {
  async applyForJob(jobId: string): Promise<Application> {
    return apiClient.post<Application>('/api/applications/', { job_id: jobId });
  },

  async getApplications(): Promise<Application[]> {
    // Default: fetch current user's applications
    const res: any = await apiClient.get('/api/applications/me');
    if (Array.isArray(res)) return res;
    return (
      res?.applications || res?.items || res?.data || res?.results || res?.results?.items || []
    );
  },

  /**
   * Get applications for a specific job (employer view)
   */
  async getApplicationsForJob(jobId: string): Promise<Application[]> {
    const res: any = await apiClient.get(`/api/applications/job/${jobId}`);
    if (Array.isArray(res)) return res;
    return (res?.applications || res?.items || res?.data || res?.results || []);
  },

  async getApplicationById(applicationId: string): Promise<Application> {
    return apiClient.get<Application>(`/api/applications/${applicationId}`);
  },
};

/**
 * Resume Service
 */
export const resumeService = {
  async uploadResume(file: File): Promise<{ resume_id: string; extracted_skills: string[]; skills_count?: number }> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.postFormData<{ resume_id: string; extracted_skills: string[]; skills_count?: number }>('/api/resumes/upload', formData);
  },

  async uploadIntroVideo(file: File): Promise<{ intro_video_path: string; intro_video_url: string }> {
    const formData = new FormData();
    formData.append('file', file, file.name || 'intro.webm');
    return apiClient.postFormData<{ intro_video_path: string; intro_video_url: string }>('/api/users/me/video', formData);
  },

  async getMySkills(): Promise<ResumeSkills> {
    return apiClient.get<ResumeSkills>('/api/resumes/me/skills');
  },
};

/**
 * Salary Prediction Service
 */
export const salaryService = {
  async predictSalary(data: SalaryPredictionRequest): Promise<SalaryPredictionResponse> {
    return apiClient.post<SalaryPredictionResponse>('/api/salary/predict', data);
  },
};

/**
 * Notifications Service
 */
export const notificationsService = {
  async getNotifications(): Promise<Notification[]> {
    return apiClient.get<Notification[]>('/api/notifications');
  },

  async markAsRead(notificationId: string): Promise<void> {
    return apiClient.post<void>(`/api/notifications/${notificationId}/read`, {});
  },

  async sendToUser(data: { user_id: number; title: string; message: string; link?: string }): Promise<{ id: number; user_id: number; title: string }> {
    return apiClient.post('/api/notifications/send', data);
  },
};

/**
 * Chatbot Service
 */
export const chatbotService = {
  async sendMessage(message: string): Promise<ChatbotResponse> {
    return apiClient.post<ChatbotResponse>('/api/chatbot/chat', { message });
  },
};

/**
 * Analytics Service
 */
export const analyticsService = {
  async getMetrics(): Promise<AnalyticsMetrics> {
    // Backend exposes a /summary route for analytics; call that.
    return apiClient.get<AnalyticsMetrics>('/api/analytics/summary');
  },

  async getJobsTrend(): Promise<Array<{ date: string; count: number }>> {
    return apiClient.get<Array<{ date: string; count: number }>>('/api/analytics/jobs/trend');
  },

  async getTopSkills(): Promise<SkillTrendItem[]> {
    const res: any = await apiClient.get('/api/analytics/skills/top');
    const items = Array.isArray(res) ? res : res?.items || [];
    return items.map((it: any) => ({
      skill: it.skill,
      count: it.job_count ?? it.count ?? 0,
      trend_pct: it.trend_pct ?? 0,
    }));
  },

  async getJobsByEmploymentType(): Promise<EmploymentTypeTrend[]> {
    const res: any = await apiClient.get('/api/analytics/jobs/by-employment-type');
    const items = Array.isArray(res) ? res : res?.items || [];
    return items.map((it: any) => ({
      employment_type: it.employment_type,
      count: it.job_count ?? it.count ?? 0,
    }));
  },

  async getJobsByCompany(): Promise<Array<{ company_name: string; job_count: number }>> {
    const res: any = await apiClient.get('/api/analytics/jobs/by-company');
    const items = Array.isArray(res) ? res : res?.items || [];
    return items.map((it: any) => ({
      company_name: it.company_name,
      job_count: it.job_count ?? it.count ?? 0,
    }));
  },

  async getProgramsByInstitution(): Promise<Array<{ institution_name: string; program_count: number }>> {
    const res: any = await apiClient.get('/api/analytics/programs/by-institution');
    const items = Array.isArray(res) ? res : res?.items || [];
    return items.map((it: any) => ({
      institution_name: it.institution_name,
      program_count: it.program_count ?? it.count ?? 0,
    }));
  },
};

/**
 * Users Service (admin)
 */
export const usersService = {
  async getUsers(limit = 50, offset = 0): Promise<{ items: User[]; total: number }> {
    const res: any = await apiClient.get(`/api/users?limit=${limit}&offset=${offset}`);
    const items = Array.isArray(res) ? res : res?.items || res?.users || [];
    return { items, total: res?.total ?? items.length };
  },
};

/**
 * Avatar Service
 */
export interface AvatarUploadResponse {
  avatar_path: string;
  avatar_url: string;
}

export const avatarService = {
  async uploadAvatar(file: File): Promise<AvatarUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.postFormData<AvatarUploadResponse>('/api/users/me/avatar', formData);
  },

  async deleteAvatar(): Promise<{ message: string }> {
    return apiClient.delete<{ message: string }>('/api/users/me/avatar');
  },
};

/**
 * Health Service
 */
export const healthService = {
  async checkHealth(): Promise<{ status: string }> {
    return apiClient.get<{ status: string }>('/health');
  },
};

/**
 * Student Interests Service
 */
export const studentInterestsService = {
  async getMyInterests(): Promise<string[]> {
    const res: any = await apiClient.get('/api/users/interests/me');
    if (Array.isArray(res)) return res.map((r: any) => (typeof r === 'string' ? r : r.interest));
    return (res?.interests || res?.items || []).map((r: any) => (typeof r === 'string' ? r : r.interest));
  },

  async addInterest(interest: string): Promise<any> {
    return apiClient.post('/api/users/interests', { interest });
  },

  async deleteInterest(interest: string): Promise<any> {
    // backend expects interest in path
    const encoded = encodeURIComponent(interest);
    return apiClient.delete(`/api/users/interests/${encoded}`);
  },
};

// Export all services
export { authService } from './auth';
export { jobsService } from './jobs';
export { programsService } from './programs';
export { institutionsService } from './institutions';
export { profileService } from './profile';
export { videoService } from './video';
