/**
 * @file RBAC Type Definitions & Access Control Models
 * @module @school-diary/backend/modules/rbac/types
 * @description Interfaces for RBAC policy checks, resource authorization, access denials, and simulation tests.
 */

import { UserRoleCode } from '../auth/types.js';

export interface RolePermissionMatrixItem {
  permissionCode: string;
  module: string;
  action: string;
  name: string;
  description: string;
  roles: Record<UserRoleCode, boolean>;
}

export interface UserEffectivePermissions {
  userId: string;
  roleCode: UserRoleCode;
  roleName: string;
  hierarchyLevel: number;
  permissions: string[];
  assignedSections: string[];
  assignedSubjects: Array<{ sectionId: string; subjectId: string; subjectName: string }>;
  accessibleWards: string[];
}

export interface AccessEvaluationRequest {
  userId?: string;
  roleCode?: UserRoleCode;
  permission?: string;
  requiredRole?: UserRoleCode | UserRoleCode[];
  resourceType?: 'SECTION' | 'WARD' | 'STUDENT' | 'DIARY' | 'ATTENDANCE' | 'LEAVE' | 'CIRCULAR' | 'USER';
  resourceId?: string;
  context?: {
    sectionId?: string;
    studentId?: string;
    subjectId?: string;
    targetUserId?: string;
  };
}

export interface AccessEvaluationResult {
  allowed: boolean;
  code: 'ACCESS_GRANTED' | 'FORBIDDEN_ROLE' | 'FORBIDDEN_PERMISSION' | 'FORBIDDEN_RESOURCE_SCOPE' | 'UNAUTHENTICATED' | 'ACCOUNT_INACTIVE';
  message: string;
  evaluatedRole: UserRoleCode;
  checkedPermission?: string;
  checkedResource?: string;
  ruleTriggered?: string;
  auditLogged: boolean;
  details?: Record<string, any>;
}

export interface AuthorizationDenialLog {
  id: string;
  timestamp: string;
  userId?: string;
  userEmail?: string;
  roleCode?: UserRoleCode;
  ipAddress: string;
  userAgent: string;
  attemptedUrl: string;
  httpMethod: string;
  requiredPermission?: string;
  requiredRoles?: string[];
  resourceType?: string;
  resourceId?: string;
  denialReason: string;
  businessRule?: string;
}

export interface RbacTestSuiteResult {
  id: string;
  name: string;
  category: string;
  businessRule: string;
  testRole: UserRoleCode;
  expectedStatus: number;
  actualStatus: number;
  passed: boolean;
  reason: string;
  payload?: any;
}
