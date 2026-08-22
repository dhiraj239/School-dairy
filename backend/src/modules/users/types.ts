/**
 * @file User Management Type Definitions
 * @module @school-diary/backend/modules/users/types
 * @description Type definitions for User CRUD, Filtering, Historical Integrity, Activity Audits, and Admin Actions (PRD Section 15, 45, 51, 72, 74).
 */

import { UserRoleCode, UserAccount } from '../auth/types.js';

export interface UserSummary {
  id: string;
  schoolId: string;
  schoolName: string;
  roleId: string;
  roleCode: UserRoleCode;
  roleName: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  failedLoginAttempts: number;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  hasHistoricalRecords: boolean;
  historicalRecordCount: number;
}

export interface UserListFilterQuery {
  search?: string;
  role?: string;
  status?: 'ALL' | 'ACTIVE' | 'INACTIVE';
  schoolId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'email' | 'role' | 'createdAt' | 'lastLoginAt' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedUsersResponse {
  users: UserSummary[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  filtersApplied: {
    search?: string;
    role?: string;
    status?: string;
    schoolId?: string;
  };
}

export interface CreateUserDTO {
  schoolId: string;
  roleCode: UserRoleCode;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  password?: string;
  autoGeneratePassword?: boolean;
  isActive?: boolean;
  avatarUrl?: string;
}

export interface UpdateUserDTO {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  avatarUrl?: string;
  roleCode?: UserRoleCode;
  schoolId?: string;
  isActive?: boolean;
}

export interface UserStatusUpdateDTO {
  isActive: boolean;
  reason?: string;
}

export interface AdminResetPasswordDTO {
  newPassword?: string;
  autoGenerate?: boolean;
  requireChangeOnNextLogin?: boolean;
}

export interface ChangeUserRoleDTO {
  newRoleCode: UserRoleCode;
  reason?: string;
}

export interface UserHistoricalRecordBreakdown {
  totalRecords: number;
  hasRecords: boolean;
  attendanceRecords: number;
  diaryEntries: number;
  gradeRecords: number;
  leaveApplications: number;
  circularsPublished: number;
  linkedWardsCount: number;
  assignedSectionsCount: number;
  summary: string;
}

export interface UserActivityItem {
  id: string;
  timestamp: string;
  action: string;
  category: 'AUTH' | 'MANAGEMENT' | 'ACADEMIC' | 'COMMUNICATION' | 'SECURITY';
  performedBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  targetUserId: string;
  ipAddress: string;
  userAgent: string;
  description: string;
  details?: Record<string, any>;
}

export interface UserDetailExtended extends UserSummary {
  historicalRecords: UserHistoricalRecordBreakdown;
  recentActivity: UserActivityItem[];
  accessibleWards?: Array<{
    studentId: string;
    firstName: string;
    lastName: string;
    grade: string;
    section: string;
    relationship: string;
  }>;
  assignedClasses?: Array<{
    classId: string;
    className: string;
    sectionName: string;
    isClassTeacher: boolean;
    subjectName?: string;
  }>;
}

export interface UserStatsResponse {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  byRole: Record<UserRoleCode, number>;
  bySchool: Array<{
    schoolId: string;
    schoolName: string;
    userCount: number;
    activeCount: number;
  }>;
  recentlyJoined: UserSummary[];
}

export interface UserTestSuiteResult {
  id: string;
  name: string;
  category: string;
  requirement: string;
  expectedStatus: number;
  actualStatus: number;
  passed: boolean;
  details: string;
}
