/**
 * Configured Axios client with JWT interceptor
 * Automatically attaches Authorization header to all requests
 */

import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

class APIClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log('API base URL:', API_BASE_URL);
    }

    // Request interceptor: Attach JWT token
    this.client.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      if (process.env.NODE_ENV !== 'production') {
        try {
          // Avoid printing the token itself, just indicate presence
          // eslint-disable-next-line no-console
          console.debug('API Request', { method: config.method, url: config.url, hasAuth: !!config.headers.Authorization });
        } catch (e) {
          /* ignore */
        }
      }
      return config;
    });

    // Response interceptor: Handle 401 errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        // Log useful debug info in development to help track 403/network errors
        if (process.env.NODE_ENV !== 'production') {
          try {
            if (error.response) {
              const status = error.response.status;
              const url = error.config?.url || '<unknown-url>';
              const method = (error.config?.method || 'get').toUpperCase();
              let body = '';
              try {
                body = typeof error.response?.data === 'string' ? error.response.data : JSON.stringify(error.response?.data);
              } catch (e) {
                body = String(error.response?.data);
              }
              // eslint-disable-next-line no-console
              console.error(`API Response Error ${status} ${method} ${url} - ${body}`);
            } else {
              const netMsg = `${error.message} ${error.config?.method?.toUpperCase() || ''} ${error.config?.url || ''}`.trim();
              // eslint-disable-next-line no-console
              console.error('API Network Error', netMsg);
            }
          } catch (e) {
            // ignore logging errors
          }
        }

        if (error.response?.status === 401) {
          // Clear token and redirect to login
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('auth_token');
      if (stored) {
        this.token = stored;
        return stored;
      }
    }
    return null;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  /**
   * GET request
   */
  async get<T>(url: string, config?: any): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, config?: any): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  /**
   * Multipart form data (for file uploads)
   */
  async postFormData<T>(url: string, formData: FormData): Promise<T> {
    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  /**
   * x-www-form-urlencoded (for login)
   */
  async postForm<T>(url: string, data: Record<string, string>): Promise<T> {
    const params = new URLSearchParams();
    Object.keys(data).forEach((key) => {
      params.append(key, data[key]);
    });

    const response = await this.client.post<T>(url, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  }

  getAxiosInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new APIClient();
export default apiClient;
