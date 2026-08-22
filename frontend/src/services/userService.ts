/**
 * @file User Management API Client
 * @module @school-diary/frontend/services/userService
 * @description Frontend service client for interacting with User Management APIs (PRD Section 15, 45, 51, 72, 74).
 */

import {
  UserSummary,
  UserListFilterQuery,
  PaginatedUsersResponse,
  SchoolRecord,
  CreateUserPayload,
  UpdateUserPayload,
  UserDetailExtended,
  UserStatsResponse,
  UserActivityItem,
  UserTestSuiteResponse,
} from '../types/user.js';
import { UserRoleCode } from '../types/auth.js';
import { authApiClient } from './authService.js';

const API_BASE = '/api/v1/users';

export class UserService {
  private static instance: UserService;

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  private getAuthHeader(token?: string): HeadersInit {
    const activeToken =
      token ||
      authApiClient.getAccessToken() ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('sd_access_token') || localStorage.getItem('access_token')
        : null);
    return activeToken
      ? { Authorization: `Bearer ${activeToken}`, 'Content-Type': 'application/json' }
      : { 'Content-Type': 'application/json' };
  }

  /**
   * List Users with search, filtering, pagination, and sorting
   */
  public async getUsers(filters: UserListFilterQuery = {}, token?: string): Promise<PaginatedUsersResponse> {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.role && filters.role !== 'ALL') params.append('role', filters.role);
    if (filters.status && filters.status !== 'ALL') params.append('status', filters.status);
    if (filters.schoolId && filters.schoolId !== 'ALL') params.append('schoolId', filters.schoolId);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const queryString = params.toString();
    const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;

    const res = await fetch(url, {
      headers: { ...this.getAuthHeader(token) },
    });

    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error?.message || 'Failed to fetch user list');
    }
    return body.data;
  }

  /**
   * Get User Management Stats
   */
  public async getUserStats(token?: string): Promise<UserStatsResponse> {
    const res = await fetch(`${API_BASE}/stats`, {
      headers: { ...this.getAuthHeader(token) },
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error?.message || 'Failed to load user statistics');
    }
    return body.data;
  }

  /**
   * Get Registered Schools
   */
  public async getSchools(token?: string): Promise<SchoolRecord[]> {
    const res = await fetch(`${API_BASE}/schools`, {
      headers: { ...this.getAuthHeader(token) },
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error?.message || 'Failed to load schools');
    }
    return body.data || [];
  }

  /**
   * Get User by ID
   */
  public async getUserById(userId: string, token?: string): Promise<UserDetailExtended> {
    const res = await fetch(`${API_BASE}/${userId}`, {
      headers: { ...this.getAuthHeader(token) },
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error?.message || 'Failed to fetch user details');
    }
    return body.data;
  }

  /**
   * Create New User
   */
  public async createUser(
    payload: CreateUserPayload,
    token?: string
  ): Promise<{ user: UserSummary; temporaryPassword?: string }> {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { ...this.getAuthHeader(token) },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) {
      const err: any = new Error(body.error?.message || 'Failed to create user account');
      err.statusCode = res.status;
      err.code = body.error?.code;
      err.details = body.error?.details;
      throw err;
    }
    return body.data;
  }

  /**
   * Update User
   */
  public async updateUser(userId: string, payload: UpdateUserPayload, token?: string): Promise<UserSummary> {
    const res = await fetch(`${API_BASE}/${userId}`, {
      method: 'PUT',
      headers: { ...this.getAuthHeader(token) },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) {
      const err: any = new Error(body.error?.message || 'Failed to update user account');
      err.statusCode = res.status;
      err.code = body.error?.code;
      err.details = body.error?.details;
      throw err;
    }
    return body.data;
  }

  /**
   * Update User Status (Activate/Deactivate)
   */
  public async updateUserStatus(
    userId: string,
    isActive: boolean,
    reason?: string,
    token?: string
  ): Promise<UserSummary> {
    const res = await fetch(`${API_BASE}/${userId}/status`, {
      method: 'PATCH',
      headers: { ...this.getAuthHeader(token) },
      body: JSON.stringify({ isActive, reason }),
    });
    const body = await res.json();
    if (!res.ok) {
      const err: any = new Error(body.error?.message || 'Failed to update account status');
      err.statusCode = res.status;
      err.code = body.error?.code;
      err.details = body.error?.details;
      throw err;
    }
    return body.data;
  }

  /**
   * Admin-initiated Password Reset
   */
  public async adminResetPassword(
    userId: string,
    autoGenerate = true,
    newPassword?: string,
    token?: string
  ): Promise<{ temporaryPassword: string; message: string }> {
    const res = await fetch(`${API_BASE}/${userId}/reset-password`, {
      method: 'POST',
      headers: { ...this.getAuthHeader(token) },
      body: JSON.stringify({ autoGenerate, newPassword }),
    });
    const body = await res.json();
    if (!res.ok) {
      const err: any = new Error(body.error?.message || 'Failed to reset user password');
      err.statusCode = res.status;
      err.code = body.error?.code;
      throw err;
    }
    return body.data;
  }

  /**
   * Change User Role
   */
  public async changeUserRole(
    userId: string,
    newRoleCode: UserRoleCode,
    reason?: string,
    token?: string
  ): Promise<UserSummary> {
    const res = await fetch(`${API_BASE}/${userId}/role`, {
      method: 'PATCH',
      headers: { ...this.getAuthHeader(token) },
      body: JSON.stringify({ newRoleCode, reason }),
    });
    const body = await res.json();
    if (!res.ok) {
      const err: any = new Error(body.error?.message || 'Failed to reassign user role');
      err.statusCode = res.status;
      err.code = body.error?.code;
      throw err;
    }
    return body.data;
  }

  /**
   * Get User Activity
   */
  public async getUserActivity(userId: string, token?: string): Promise<UserActivityItem[]> {
    const res = await fetch(`${API_BASE}/${userId}/activity`, {
      headers: { ...this.getAuthHeader(token) },
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error?.message || 'Failed to load user activity logs');
    }
    return body.data || [];
  }

  /**
   * Delete User (Guarded by historical records)
   */
  public async deleteUser(userId: string, token?: string): Promise<{ deleted: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/${userId}`, {
      method: 'DELETE',
      headers: { ...this.getAuthHeader(token) },
    });
    const body = await res.json();
    if (!res.ok) {
      const err: any = new Error(body.error?.message || 'Failed to delete user');
      err.statusCode = res.status;
      err.code = body.error?.code;
      err.details = body.error?.details;
      throw err;
    }
    return body.data;
  }

  /**
   * Run Stage 5 Automated Test Suite
   */
  public async runTestSuite(token?: string): Promise<UserTestSuiteResponse> {
    const res = await fetch(`${API_BASE}/test-suite`, {
      method: 'POST',
      headers: { ...this.getAuthHeader(token) },
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error?.message || 'Failed to execute user test suite');
    }
    return body.data;
  }
}

export const userService = UserService.getInstance();
