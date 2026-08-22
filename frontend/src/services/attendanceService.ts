/**
 * @file Attendance Frontend API Service
 * @module @school-diary/frontend/services/attendanceService
 * @description HTTP client for roll-calls, student/parent portals, audited modifications, audit trails, and test suites (PRD Sections 27, 45, 51, 68, 85, 88).
 */

import { authApiClient } from './authService.js';
import {
  AttendanceRecord,
  AttendanceAuditLog,
  RecordBulkAttendanceDTO,
  UpdateAttendanceDTO,
  AttendanceFilterParams,
  StudentAttendanceStats,
  SectionDailyAttendanceSummary,
  AttendanceMonthlyTrend,
  ParentWardAttendanceSummary,
  AttendanceTestSuiteResponse,
} from '../types/attendance.js';

const API_BASE = '/api/v1/attendance';

export class AttendanceService {
  private static getHeaders(): Record<string, string> {
    const token = authApiClient.getAccessToken() || localStorage.getItem('sd_access_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        ...AttendanceService.getHeaders(),
        ...(options.headers || {}),
      },
    });

    const body = await res.json();
    if (!res.ok || !body.success) {
      const errorMsg = body?.error?.message || `API Error: ${res.statusText}`;
      const err: any = new Error(errorMsg);
      err.statusCode = res.status;
      err.details = body?.error?.details || [];
      throw err;
    }

    return body.data;
  }

  /**
   * Record bulk attendance for a class section (PRD Section 27)
   */
  public static async recordBulkAttendance(dto: RecordBulkAttendanceDTO): Promise<{
    message: string;
    createdCount: number;
    updatedCount: number;
    summary: SectionDailyAttendanceSummary;
  }> {
    return this.request<{
      message: string;
      createdCount: number;
      updatedCount: number;
      summary: SectionDailyAttendanceSummary;
    }>('/bulk', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  /**
   * Modify past attendance record with mandatory audit reason (PRD Section 51, Rule 6)
   */
  public static async updateAttendance(id: string, dto: UpdateAttendanceDTO): Promise<AttendanceRecord> {
    return this.request<AttendanceRecord>(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  /**
   * Get section daily roll-call summary and student breakdown
   */
  public static async getSectionDailySummary(
    sectionId: string,
    date?: string,
    academicYearId?: string
  ): Promise<SectionDailyAttendanceSummary> {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (academicYearId) params.append('academicYearId', academicYearId);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request<SectionDailyAttendanceSummary>(`/sections/${sectionId}/daily${qs}`);
  }

  /**
   * Get student attendance profile, metrics & monthly trends
   */
  public static async getStudentAttendance(
    studentId: string,
    academicYearId?: string
  ): Promise<{
    student: any;
    stats: StudentAttendanceStats;
    recentRecords: AttendanceRecord[];
    monthlyTrends: AttendanceMonthlyTrend[];
  }> {
    const params = new URLSearchParams();
    if (academicYearId) params.append('academicYearId', academicYearId);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request<{
      student: any;
      stats: StudentAttendanceStats;
      recentRecords: AttendanceRecord[];
      monthlyTrends: AttendanceMonthlyTrend[];
    }>(`/students/${studentId}${qs}`);
  }

  /**
   * Get logged-in pupil self attendance (Student Portal)
   */
  public static async getMyAttendance(academicYearId?: string): Promise<{
    student: any;
    stats: StudentAttendanceStats;
    recentRecords: AttendanceRecord[];
    monthlyTrends: AttendanceMonthlyTrend[];
  }> {
    const params = new URLSearchParams();
    if (academicYearId) params.append('academicYearId', academicYearId);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request<{
      student: any;
      stats: StudentAttendanceStats;
      recentRecords: AttendanceRecord[];
      monthlyTrends: AttendanceMonthlyTrend[];
    }>(`/me${qs}`);
  }

  /**
   * Get Parent guardian linked children overview (Parent Portal)
   */
  public static async getParentWardsOverview(academicYearId?: string): Promise<{
    parent: any;
    wards: ParentWardAttendanceSummary[];
  }> {
    const params = new URLSearchParams();
    if (academicYearId) params.append('academicYearId', academicYearId);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request<{
      parent: any;
      wards: ParentWardAttendanceSummary[];
    }>(`/parent/wards${qs}`);
  }

  /**
   * Query historical attendance records with pagination & filters
   */
  public static async getRecords(filter: AttendanceFilterParams): Promise<{
    records: AttendanceRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams();
    if (filter.schoolId) params.append('schoolId', filter.schoolId);
    if (filter.academicYearId) params.append('academicYearId', filter.academicYearId);
    if (filter.classId) params.append('classId', filter.classId);
    if (filter.sectionId) params.append('sectionId', filter.sectionId);
    if (filter.studentId) params.append('studentId', filter.studentId);
    if (filter.startDate) params.append('startDate', filter.startDate);
    if (filter.endDate) params.append('endDate', filter.endDate);
    if (filter.status) params.append('status', filter.status);
    if (filter.page) params.append('page', String(filter.page));
    if (filter.limit) params.append('limit', String(filter.limit));

    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request<{
      records: AttendanceRecord[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/records${qs}`);
  }

  /**
   * Query immutable modification audit logs (PRD Section 51)
   */
  public static async getAuditLogs(filter?: {
    schoolId?: string;
    studentId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<AttendanceAuditLog[]> {
    const params = new URLSearchParams();
    if (filter?.schoolId) params.append('schoolId', filter.schoolId);
    if (filter?.studentId) params.append('studentId', filter.studentId);
    if (filter?.startDate) params.append('startDate', filter.startDate);
    if (filter?.endDate) params.append('endDate', filter.endDate);
    if (filter?.limit) params.append('limit', String(filter.limit));

    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request<AttendanceAuditLog[]>(`/audit-logs${qs}`);
  }

  /**
   * Trigger Stage 7 Automated PRD Compliance Test Suite
   */
  public static async runTestSuite(): Promise<AttendanceTestSuiteResponse> {
    return this.request<AttendanceTestSuiteResponse>('/test-suite/run', {
      method: 'POST',
    });
  }
}

export const attendanceService = AttendanceService;
