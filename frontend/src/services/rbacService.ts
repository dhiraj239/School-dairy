/**
 * @file RBAC Service Client
 * @module @school-diary/frontend/services/rbacService
 * @description API client for RBAC permissions, role definitions, access simulations, and denial audit logs.
 */

import {
  PermissionDefinition,
  RoleConfig,
  RolePermissionMatrixItem,
  UserEffectivePermissions,
  AccessEvaluationResult,
  AuthorizationDenialLog,
  RbacTestSuiteResult,
} from '../types/rbac.js';
import { UserRoleCode } from '../types/auth.js';

const API_BASE = '/api/v1/rbac';

export class RbacService {
  private static instance: RbacService;

  public static getInstance(): RbacService {
    if (!RbacService.instance) {
      RbacService.instance = new RbacService();
    }
    return RbacService.instance;
  }

  private getAuthHeader(token?: string): HeadersInit {
    const activeToken = token || localStorage.getItem('access_token');
    return activeToken ? { Authorization: `Bearer ${activeToken}` } : {};
  }

  public async getPermissions(): Promise<PermissionDefinition[]> {
    const res = await fetch(`${API_BASE}/permissions`);
    const data = await res.json();
    return data.data?.permissions || [];
  }

  public async getRoles(): Promise<RoleConfig[]> {
    const res = await fetch(`${API_BASE}/roles`);
    const data = await res.json();
    return data.data?.roles || [];
  }

  public async getPermissionMatrix(): Promise<RolePermissionMatrixItem[]> {
    const res = await fetch(`${API_BASE}/matrix`);
    const data = await res.json();
    return data.data?.matrix || [];
  }

  public async getUserEffectivePermissions(token?: string): Promise<UserEffectivePermissions | null> {
    const res = await fetch(`${API_BASE}/user-permissions`, {
      headers: { ...this.getAuthHeader(token) },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data || null;
  }

  public async evaluateAccess(params: {
    userId?: string;
    roleCode?: UserRoleCode;
    permission?: string;
    requiredRole?: UserRoleCode | UserRoleCode[];
    resourceType?: string;
    resourceId?: string;
    context?: Record<string, any>;
    token?: string;
  }): Promise<AccessEvaluationResult> {
    const res = await fetch(`${API_BASE}/evaluate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeader(params.token),
      },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    return data.data;
  }

  public async getDenialLogs(token?: string): Promise<AuthorizationDenialLog[]> {
    const res = await fetch(`${API_BASE}/denial-logs`, {
      headers: { ...this.getAuthHeader(token) },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data?.logs || [];
  }

  public async clearDenialLogs(token?: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/denial-logs`, {
      method: 'DELETE',
      headers: { ...this.getAuthHeader(token) },
    });
    return res.ok;
  }

  public async runTestSuite(): Promise<{
    totalTests: number;
    passedCount: number;
    failedCount: number;
    allPassed: boolean;
    results: RbacTestSuiteResult[];
  }> {
    const res = await fetch(`${API_BASE}/run-test-suite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    return data.data;
  }

  // --- Real Middleware Call Verifications ---

  public async testDiaryEndpoint(sectionId: string, token?: string) {
    const res = await fetch(`${API_BASE}/demo/diary/section/${sectionId}`, {
      headers: { ...this.getAuthHeader(token) },
    });
    return { status: res.status, data: await res.json() };
  }

  public async testPostDiary(payload: { sectionId: string; subjectId: string; title: string; content: string; dueDate: string }, token?: string) {
    const res = await fetch(`${API_BASE}/demo/diary/post`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeader(token) },
      body: JSON.stringify(payload),
    });
    return { status: res.status, data: await res.json() };
  }

  public async testMarkAttendance(payload: { sectionId: string; date?: string; records?: any[] }, token?: string) {
    const res = await fetch(`${API_BASE}/demo/attendance/mark`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeader(token) },
      body: JSON.stringify(payload),
    });
    return { status: res.status, data: await res.json() };
  }

  public async testStudentRecord(studentId: string, token?: string) {
    const res = await fetch(`${API_BASE}/demo/students/${studentId}/records`, {
      headers: { ...this.getAuthHeader(token) },
    });
    return { status: res.status, data: await res.json() };
  }

  public async testSubmitLeave(payload: { studentId: string; startDate: string; endDate: string; reason: string }, token?: string) {
    const res = await fetch(`${API_BASE}/demo/leaves/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeader(token) },
      body: JSON.stringify(payload),
    });
    return { status: res.status, data: await res.json() };
  }

  public async testPublishCircular(payload: { title: string; category?: string; targetAudience?: string; content: string }, token?: string) {
    const res = await fetch(`${API_BASE}/demo/circulars/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeader(token) },
      body: JSON.stringify(payload),
    });
    return { status: res.status, data: await res.json() };
  }
}

export const rbacClient = RbacService.getInstance();
