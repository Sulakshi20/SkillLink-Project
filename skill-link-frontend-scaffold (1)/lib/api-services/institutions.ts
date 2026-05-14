import { apiClient } from '../api-client';
import { InstitutionCreatePayload, InstitutionProfile } from '../types';

export const institutionsService = {
  async getMyInstitution(): Promise<InstitutionProfile | null> {
    return apiClient.get<InstitutionProfile | null>('/api/institutions/me');
  },

  async createInstitution(data: InstitutionCreatePayload): Promise<InstitutionProfile> {
    return apiClient.post<InstitutionProfile>('/api/institutions', data);
  },

  async updateMyInstitution(data: InstitutionCreatePayload): Promise<InstitutionProfile> {
    return apiClient.put<InstitutionProfile>('/api/institutions/me', data);
  },

  async getInstitution(institutionId: string | number): Promise<InstitutionProfile> {
    return apiClient.get<InstitutionProfile>(`/api/institutions/${institutionId}`);
  },
};
