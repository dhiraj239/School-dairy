/**
 * @file Frontend Authentication Type Definitions
 * @module @school-diary/frontend/types/auth
 */

export type UserRoleCode =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'CLASS_TEACHER'
  | 'SUBJECT_TEACHER'
  | 'STUDENT'
  | 'PARENT';

export interface UserProfile {
  id: string;
  schoolId: string;
  schoolName?: string;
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
  lastLoginAt?: string;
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

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface UserSessionInfo {
  id: string;
  userId: string;
  token: string;
  refreshToken: string;
  userAgent?: string;
  ipAddress?: string;
  createdAt: string;
  expiresAt: string;
  lastActiveAt: string;
  isValid: boolean;
}

export interface TestAccountInfo {
  roleCode: UserRoleCode;
  email: string;
  defaultPassword: string;
  fullName: string;
  isActive: boolean;
  description: string;
}

export interface AuthAuditLogItem {
  id: string;
  schoolId?: string;
  userId?: string;
  userEmail?: string;
  eventType: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING';
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface ApiResponseEnvelope<T = any> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string; code?: string }>;
  };
  meta: {
    timestamp: string;
    requestId: string;
  };
}
