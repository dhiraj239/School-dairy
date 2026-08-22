/**
 * @file Authentication API Client Service
 * @module @school-diary/frontend/services/authService
 * @description Interfaces with /api/v1/auth REST endpoints with auto token injection, token refresh, and error unwrapping.
 */

import {
  UserProfile,
  AuthTokens,
  UserSessionInfo,
  TestAccountInfo,
  AuthAuditLogItem,
  ApiResponseEnvelope,
} from '../types/auth.js';

const API_BASE = '/api/v1/auth';

class AuthService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.loadPersistedTokens();
  }

  private loadPersistedTokens(): void {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('sd_access_token');
      this.refreshToken = localStorage.getItem('sd_refresh_token');
    }
  }

  public setTokens(tokens: AuthTokens | null): void {
    if (tokens) {
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;
      if (typeof window !== 'undefined') {
        localStorage.setItem('sd_access_token', tokens.accessToken);
        localStorage.setItem('sd_refresh_token', tokens.refreshToken);
      }
    } else {
      this.accessToken = null;
      this.refreshToken = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sd_access_token');
        localStorage.removeItem('sd_refresh_token');
      }
    }
  }

  public getAccessToken(): string | null {
    return this.accessToken;
  }

  public getRefreshToken(): string | null {
    return this.refreshToken;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponseEnvelope<T>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.accessToken && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        return {
          success: false,
          statusCode: response.status,
          message: `Server returned non-JSON response (${response.status} ${response.statusText}).`,
          error: {
            code: 'INVALID_RESPONSE_FORMAT',
            message: text.substring(0, 300),
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: 'client-err',
          },
        } as ApiResponseEnvelope<T>;
      }

      const data: ApiResponseEnvelope<T> = await response.json();

      // If token expired (401 with TOKEN_EXPIRED), try to refresh token once automatically
      if (response.status === 401 && data.error?.code === 'TOKEN_EXPIRED' && this.refreshToken && endpoint !== '/refresh') {
        try {
          const refreshRes = await this.refreshTokenFlow();
          if (refreshRes.success && refreshRes.data) {
            headers['Authorization'] = `Bearer ${refreshRes.data.tokens.accessToken}`;
            const retryResponse = await fetch(`${API_BASE}${endpoint}`, {
              ...options,
              headers,
            });
            const retryContentType = retryResponse.headers.get('content-type');
            if (retryContentType && retryContentType.includes('application/json')) {
              return await retryResponse.json();
            }
          }
        } catch (refreshErr) {
          this.setTokens(null);
        }
      }

      return data;
    } catch (networkError: any) {
      return {
        success: false,
        statusCode: 0,
        message: 'Network connection failed. Please check backend server status.',
        error: {
          code: 'NETWORK_ERROR',
          message: networkError.message || 'Unable to connect to the API server.',
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: 'client-err',
        },
      };
    }
  }

  // --- Core API Methods ---

  public async login(email: string, password: string, rememberMe = false): Promise<ApiResponseEnvelope<{ user: UserProfile; tokens: AuthTokens; sessionId: string }>> {
    const res = await this.request<{ user: UserProfile; tokens: AuthTokens; sessionId: string }>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, rememberMe }),
    });

    if (res.success && res.data?.tokens) {
      this.setTokens(res.data.tokens);
    }
    return res;
  }

  public async register(payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    schoolId: string;
    roleCode: string;
    phoneNumber?: string;
  }): Promise<ApiResponseEnvelope<{ user: UserProfile; tokens: AuthTokens; sessionId: string }>> {
    const res = await this.request<{ user: UserProfile; tokens: AuthTokens; sessionId: string }>('/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!res.success) {
      console.error('[AuthService] Registration failed:', {
        status: res.statusCode,
        message: res.message,
        error: res.error,
        payload: { ...payload, password: '[REDACTED]' },
      });
    }

    if (res.success && res.data?.tokens) {
      this.setTokens(res.data.tokens);
    }
    return res;
  }

  public async logout(sessionId?: string): Promise<ApiResponseEnvelope<null>> {
    const res = await this.request<null>('/logout', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
    this.setTokens(null);
    return res;
  }

  public async refreshTokenFlow(): Promise<ApiResponseEnvelope<{ tokens: AuthTokens; user: UserProfile }>> {
    if (!this.refreshToken) {
      return {
        success: false,
        statusCode: 400,
        message: 'No refresh token stored.',
        error: { code: 'NO_REFRESH_TOKEN', message: 'No refresh token available.' },
        meta: { timestamp: new Date().toISOString(), requestId: 'local' },
      };
    }

    const res = await this.request<{ tokens: AuthTokens; user: UserProfile }>('/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: this.refreshToken }),
    });

    if (res.success && res.data?.tokens) {
      this.setTokens(res.data.tokens);
    } else {
      this.setTokens(null);
    }

    return res;
  }

  public async getMe(): Promise<ApiResponseEnvelope<UserProfile>> {
    return this.request<UserProfile>('/me', {
      method: 'GET',
    });
  }

  public async forgotPassword(email: string): Promise<ApiResponseEnvelope<{ message: string; previewToken?: string }>> {
    return this.request<{ message: string; previewToken?: string }>('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  public async resetPassword(token: string, newPassword: string, confirmPassword?: string): Promise<ApiResponseEnvelope<null>> {
    return this.request<null>('/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword, confirmPassword }),
    });
  }

  public async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponseEnvelope<null>> {
    return this.request<null>('/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  public async getSessions(): Promise<ApiResponseEnvelope<UserSessionInfo[]>> {
    return this.request<UserSessionInfo[]>('/sessions', {
      method: 'GET',
    });
  }

  public async revokeSession(sessionId: string): Promise<ApiResponseEnvelope<null>> {
    return this.request<null>(`/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  public async setAccountStatus(userId: string, isActive: boolean): Promise<ApiResponseEnvelope<UserProfile>> {
    return this.request<UserProfile>(`/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  public async getAuditLogs(limit = 100): Promise<ApiResponseEnvelope<AuthAuditLogItem[]>> {
    return this.request<AuthAuditLogItem[]>(`/audit-logs?limit=${limit}`, {
      method: 'GET',
    });
  }

  public async getTestAccounts(): Promise<ApiResponseEnvelope<TestAccountInfo[]>> {
    return this.request<TestAccountInfo[]>('/test-accounts', {
      method: 'GET',
    });
  }
}

export const authApiClient = new AuthService();
