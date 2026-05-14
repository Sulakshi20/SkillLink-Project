import { apiClient } from '../api-client';

export const videoService = {
  async uploadIntroVideo(file: File): Promise<{ intro_video_path: string; intro_video_url: string }> {
    const formData = new FormData();
    formData.append('file', file, file.name || 'intro.webm');
    return apiClient.postFormData<{ intro_video_path: string; intro_video_url: string }>('/api/users/me/video', formData);
  },

  async deleteIntroVideo(): Promise<{ message: string; removed: boolean }> {
    return apiClient.delete<{ message: string; removed: boolean }>('/api/users/me/video');
  },
};

export default videoService;
