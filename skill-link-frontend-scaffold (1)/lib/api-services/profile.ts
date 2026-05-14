import { apiClient } from '../api-client';
import {
  UserProfile,
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
  ExternalLink,
  ExternalLinkPayload,
} from '../types';

/**
 * Profile Service - CRUD for user profile, education, experience, external links
 */
export const profileService = {
  /**
   * Get full profile with education, experience, and external links
   */
  async getProfile(): Promise<UserProfile> {
    return apiClient.get<UserProfile>('/api/users/me/profile');
  },

  // ==================== Education ====================

  async getEducations(): Promise<Education[]> {
    return apiClient.get<Education[]>('/api/users/me/education');
  },

  async createEducation(payload: EducationPayload): Promise<Education> {
    return apiClient.post<Education>('/api/users/me/education', payload);
  },

  async updateEducation(id: number, payload: EducationPayload): Promise<Education> {
    return apiClient.put<Education>(`/api/users/me/education/${id}`, payload);
  },

  async deleteEducation(id: number): Promise<void> {
    return apiClient.delete<void>(`/api/users/me/education/${id}`);
  },

  // ==================== Experience ====================

  async getExperiences(): Promise<Experience[]> {
    return apiClient.get<Experience[]>('/api/users/me/experience');
  },

  async createExperience(payload: ExperiencePayload): Promise<Experience> {
    return apiClient.post<Experience>('/api/users/me/experience', payload);
  },

  async updateExperience(id: number, payload: ExperiencePayload): Promise<Experience> {
    return apiClient.put<Experience>(`/api/users/me/experience/${id}`, payload);
  },

  async deleteExperience(id: number): Promise<void> {
    return apiClient.delete<void>(`/api/users/me/experience/${id}`);
  },

  // ==================== External Links ====================

  async getExternalLinks(): Promise<ExternalLink[]> {
    return apiClient.get<ExternalLink[]>('/api/users/me/external-links');
  },

  async createExternalLink(payload: ExternalLinkPayload): Promise<ExternalLink> {
    return apiClient.post<ExternalLink>('/api/users/me/external-links', payload);
  },

  async updateExternalLink(id: number, payload: ExternalLinkPayload): Promise<ExternalLink> {
    return apiClient.put<ExternalLink>(`/api/users/me/external-links/${id}`, payload);
  },

  async deleteExternalLink(id: number): Promise<void> {
    return apiClient.delete<void>(`/api/users/me/external-links/${id}`);
  },
};
