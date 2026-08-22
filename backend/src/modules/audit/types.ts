/**
 * @file Audit Log Types & DTOs
 * @module @school-diary/backend/modules/audit/types
 */

export type AuditActionType =
  | 'USER_CREATE'
  | 'USER_UPDATE'
  | 'USER_DELETE'
  | 'ROLE_CHANGE'
  | 'PERMISSION_CHANGE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'LOGIN_FAILED'
  | 'AUTH_DENIED'
  | 'DATA_EXPORT'
  | 'RESULT_MODIFY'
  | 'ATTENDANCE_CHANGE'
  | 'CERTIFICATE_ISSUE'
  | 'FILE_UPLOAD'
  | 'FILE_DELETE'
  | 'CONFIG_CHANGE'
  | 'SYSTEM_ACTION';

export interface AuditLogRecord {
  id: string;
  userId?: string;
  userName?: string;
  userRole?: string;
  action: AuditActionType;
  module: string;
  description: string;
  targetResource?: string;
  targetId?: string;
  beforeValues?: any;
  afterValues?: any;
  ipAddress?: string;
  userAgent?: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING';
  timestamp: string;
}

export interface CreateAuditLogDTO {
  userId?: string;
  userName?: string;
  userRole?: string;
  action: AuditActionType;
  module: string;
  description: string;
  targetResource?: string;
  targetId?: string;
  beforeValues?: any;
  afterValues?: any;
  ipAddress?: string;
  userAgent?: string;
  status?: 'SUCCESS' | 'FAILURE' | 'WARNING';
}

export interface AuditFilterParams {
  userId?: string;
  action?: string;
  module?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}
