/**
 * @file Authentication & User Management Type Definitions
 * @module @school-diary/backend/modules/auth/types
 * @description Type definitions for Authentication, Tokens, Sessions, Roles, and Audit Logs (PRD Sections 7, 14, 15, 51).
 */

export type UserRoleCode =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'CLASS_TEACHER'
  | 'SUBJECT_TEACHER'
  | 'STUDENT'
  | 'PARENT';

export interface UserRole {
  id: string;
  code: UserRoleCode;
  name: string;
  description: string;
  isSystemRole: boolean;
}

export interface UserAccount {
  id: string;
  schoolId: string;
  roleId: string;
  roleCode: UserRoleCode;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  failedLoginAttempts: number;
  lockoutUntil?: string;
  lastLoginAt?: string;
  lastLoginIp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileResponse {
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

export interface UserSession {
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

export interface PasswordResetToken {
  id: string;
  userId: string;
  email: string;
  token: string;
  expiresAt: string;
  isUsed: boolean;
  createdAt: string;
}

export interface JWTPayload {
  userId: string;
  schoolId: string;
  roleCode: UserRoleCode;
  email: string;
  fullName: string;
  sessionId: string;
  jti?: string;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
  tokenVersion?: number;
  iat?: number;
  exp?: number;
}

export type AuthAuditEventType =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'TOKEN_REFRESH'
  | 'PASSWORD_RESET_REQUEST'
  | 'PASSWORD_RESET_SUCCESS'
  | 'PASSWORD_CHANGE'
  | 'REGISTER_SUCCESS'
  | 'ACCOUNT_ACTIVATED'
  | 'ACCOUNT_DEACTIVATED'
  | 'SESSION_REVOKED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'ACCOUNT_LOCKED';

export interface AuthAuditLog {
  id: string;
  schoolId?: string;
  userId?: string;
  userEmail?: string;
  eventType: AuthAuditEventType;
  description: string;
  ipAddress: string;
  userAgent: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING';
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface StandardApiResponse<T = any> {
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
