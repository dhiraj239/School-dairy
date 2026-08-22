/**
 * @file RBAC Business Logic & Policy Evaluation Service
 * @module @school-diary/backend/modules/rbac/service
 * @description Core RBAC decision engine executing role matrix validation, resource-level boundary enforcement, and access simulation.
 */

import { UserRoleCode } from '../auth/types.js';
import { roleHasPermission, ROLE_CONFIGURATIONS } from '../../config/roles.js';
import { rbacRepository } from './repository.js';
import { authRepository } from '../auth/repository.js';
import {
  AccessEvaluationRequest,
  AccessEvaluationResult,
  UserEffectivePermissions,
  AuthorizationDenialLog,
} from './types.js';

export class RbacService {
  private static instance: RbacService;

  public static getInstance(): RbacService {
    if (!RbacService.instance) {
      RbacService.instance = new RbacService();
    }
    return RbacService.instance;
  }

  /**
   * Evaluate whether a user has permission to perform an action on an optional resource
   */
  public async evaluateAccess(
    request: AccessEvaluationRequest,
    contextInfo?: { ip?: string; userAgent?: string; url?: string; method?: string }
  ): Promise<AccessEvaluationResult> {
    const ip = contextInfo?.ip || '127.0.0.1';
    const userAgent = contextInfo?.userAgent || 'RBAC-Evaluation-Engine';
    const url = contextInfo?.url || '/api/v1/rbac/evaluate';
    const method = contextInfo?.method || 'POST';

    // 1. Resolve User & Role
    let userAccount = request.userId ? await authRepository.findUserById(request.userId) : null;
    const roleCode: UserRoleCode = request.roleCode || (userAccount ? userAccount.roleCode : 'STUDENT');

    if (userAccount && !userAccount.isActive) {
      const denial = rbacRepository.recordDenial({
        userId: userAccount.id,
        userEmail: userAccount.email,
        roleCode,
        ipAddress: ip,
        userAgent,
        attemptedUrl: url,
        httpMethod: method,
        denialReason: 'User account is deactivated.',
        businessRule: 'Security Enforcement: Inactive accounts are blocked from all operations.',
      });

      return {
        allowed: false,
        code: 'ACCOUNT_INACTIVE',
        message: 'Account has been deactivated. Operation forbidden.',
        evaluatedRole: roleCode,
        auditLogged: true,
        details: { logId: denial.id },
      };
    }

    // 2. Super Admin bypass (Super Admin has unrestricted authority)
    if (roleCode === 'SUPER_ADMIN') {
      return {
        allowed: true,
        code: 'ACCESS_GRANTED',
        message: 'Access granted via Super Admin global bypass.',
        evaluatedRole: 'SUPER_ADMIN',
        checkedPermission: request.permission,
        auditLogged: false,
      };
    }

    // 3. Role-Level Check (if specific roles are required)
    if (request.requiredRole) {
      const allowedRoles = Array.isArray(request.requiredRole) ? request.requiredRole : [request.requiredRole];
      if (!allowedRoles.includes(roleCode)) {
        const denial = rbacRepository.recordDenial({
          userId: userAccount?.id,
          userEmail: userAccount?.email,
          roleCode,
          ipAddress: ip,
          userAgent,
          attemptedUrl: url,
          httpMethod: method,
          requiredRoles: allowedRoles,
          denialReason: `User role [${roleCode}] is not in required list [${allowedRoles.join(', ')}].`,
          businessRule: 'Rule: Role hierarchy gatekeeping.',
        });

        return {
          allowed: false,
          code: 'FORBIDDEN_ROLE',
          message: `Access denied. Role [${roleCode}] does not have required role clearance.`,
          evaluatedRole: roleCode,
          auditLogged: true,
          details: { requiredRoles: allowedRoles, logId: denial.id },
        };
      }
    }

    // 4. Permission Check
    if (request.permission) {
      const hasPerm = roleHasPermission(roleCode, request.permission);
      if (!hasPerm) {
        const denial = rbacRepository.recordDenial({
          userId: userAccount?.id,
          userEmail: userAccount?.email,
          roleCode,
          ipAddress: ip,
          userAgent,
          attemptedUrl: url,
          httpMethod: method,
          requiredPermission: request.permission,
          denialReason: `Role [${roleCode}] lacks permission [${request.permission}].`,
          businessRule: 'Rule: Granular permission matrix validation.',
        });

        return {
          allowed: false,
          code: 'FORBIDDEN_PERMISSION',
          message: `Forbidden: Role [${roleCode}] lacks required permission [${request.permission}].`,
          evaluatedRole: roleCode,
          checkedPermission: request.permission,
          auditLogged: true,
          details: { logId: denial.id },
        };
      }
    }

    // 5. Resource-Level Checks & Business Rules (Section 88 Rules 1, 2, 3, 4)
    if (request.resourceType && (request.resourceId || request.context)) {
      const targetUserId = request.userId || userAccount?.id || '';

      // --- Rule 3: Parent Ward Isolation ---
      if (roleCode === 'PARENT' && (request.resourceType === 'WARD' || request.resourceType === 'STUDENT')) {
        const studentId = request.resourceId || request.context?.studentId;
        if (studentId) {
          const isLinked = rbacRepository.isParentLinkedToWard(targetUserId, studentId);
          if (!isLinked) {
            const denial = rbacRepository.recordDenial({
              userId: targetUserId,
              userEmail: userAccount?.email,
              roleCode,
              ipAddress: ip,
              userAgent,
              attemptedUrl: url,
              httpMethod: method,
              resourceType: 'STUDENT_WARD',
              resourceId: studentId,
              denialReason: `Parent [${targetUserId}] attempted to access unauthorized ward [${studentId}].`,
              businessRule: 'Rule 3: Parents can only access records of their linked children.',
            });

            return {
              allowed: false,
              code: 'FORBIDDEN_RESOURCE_SCOPE',
              message: 'Access denied: You are not authorized to view or manage records for this student.',
              evaluatedRole: roleCode,
              checkedResource: `Student Ward: ${studentId}`,
              ruleTriggered: 'Section 88 Rule 3 (Parent Ward Isolation)',
              auditLogged: true,
              details: { studentId, logId: denial.id },
            };
          }
        }
      }

      // --- Rule 4: Student Self Isolation ---
      if (roleCode === 'STUDENT' && (request.resourceType === 'STUDENT' || request.resourceType === 'ATTENDANCE' || request.resourceType === 'LEAVE')) {
        const studentId = request.resourceId || request.context?.studentId;
        if (studentId && studentId !== targetUserId) {
          const denial = rbacRepository.recordDenial({
            userId: targetUserId,
            userEmail: userAccount?.email,
            roleCode,
            ipAddress: ip,
            userAgent,
            attemptedUrl: url,
            httpMethod: method,
            resourceType: 'STUDENT_SELF',
            resourceId: studentId,
            denialReason: `Student [${targetUserId}] attempted to access other student's record [${studentId}].`,
            businessRule: 'Rule 4: Students can only view their own personal academic data.',
          });

          return {
            allowed: false,
            code: 'FORBIDDEN_RESOURCE_SCOPE',
            message: 'Access denied: Students may only access their own personal academic records.',
            evaluatedRole: roleCode,
            checkedResource: `Student: ${studentId}`,
            ruleTriggered: 'Section 88 Rule 4 (Student Self Isolation)',
            auditLogged: true,
            details: { studentId, logId: denial.id },
          };
        }
      }

      // --- Rule 1: Class Teacher Section Scope ---
      if (roleCode === 'CLASS_TEACHER' && (request.resourceType === 'SECTION' || request.resourceType === 'ATTENDANCE')) {
        const sectionId = request.resourceId || request.context?.sectionId;
        if (sectionId) {
          const isAssigned = rbacRepository.isClassTeacherForSection(targetUserId, sectionId);
          if (!isAssigned) {
            const denial = rbacRepository.recordDenial({
              userId: targetUserId,
              userEmail: userAccount?.email,
              roleCode,
              ipAddress: ip,
              userAgent,
              attemptedUrl: url,
              httpMethod: method,
              resourceType: 'SECTION',
              resourceId: sectionId,
              denialReason: `Class Teacher [${targetUserId}] is not the class coordinator for section [${sectionId}].`,
              businessRule: 'Rule 1: Class teachers can only mark roll-call or manage records for assigned sections.',
            });

            return {
              allowed: false,
              code: 'FORBIDDEN_RESOURCE_SCOPE',
              message: 'Access denied: You are not assigned as the Class Coordinator for this section.',
              evaluatedRole: roleCode,
              checkedResource: `Section: ${sectionId}`,
              ruleTriggered: 'Section 88 Rule 1 (Class Teacher Scope)',
              auditLogged: true,
              details: { sectionId, logId: denial.id },
            };
          }
        }
      }

      // --- Rule 2: Subject Teacher Course & Section Scope ---
      if (roleCode === 'SUBJECT_TEACHER' && request.resourceType === 'DIARY') {
        const sectionId = request.context?.sectionId || request.resourceId;
        const subjectId = request.context?.subjectId;
        if (sectionId) {
          const isAssigned = rbacRepository.isSubjectTeacherForSection(targetUserId, sectionId, subjectId);
          if (!isAssigned) {
            const denial = rbacRepository.recordDenial({
              userId: targetUserId,
              userEmail: userAccount?.email,
              roleCode,
              ipAddress: ip,
              userAgent,
              attemptedUrl: url,
              httpMethod: method,
              resourceType: 'DIARY_SECTION_SUBJECT',
              resourceId: `${sectionId}:${subjectId || 'any'}`,
              denialReason: `Subject Teacher [${targetUserId}] is not mapped to teach in section [${sectionId}].`,
              businessRule: 'Rule 2: Subject teachers can only post homework/diary for assigned courses and sections.',
            });

            return {
              allowed: false,
              code: 'FORBIDDEN_RESOURCE_SCOPE',
              message: 'Access denied: You are not assigned to teach this subject/section.',
              evaluatedRole: roleCode,
              checkedResource: `Section: ${sectionId}, Subject: ${subjectId || 'N/A'}`,
              ruleTriggered: 'Section 88 Rule 2 (Subject Teacher Scope)',
              auditLogged: true,
              details: { sectionId, subjectId, logId: denial.id },
            };
          }
        }
      }
    }

    // 6. Access Approved
    return {
      allowed: true,
      code: 'ACCESS_GRANTED',
      message: 'Access authorized successfully.',
      evaluatedRole: roleCode,
      checkedPermission: request.permission,
      auditLogged: false,
    };
  }

  /**
   * Log an explicit security access denial
   */
  public logDenial(entry: Omit<AuthorizationDenialLog, 'id' | 'timestamp'>): AuthorizationDenialLog {
    return rbacRepository.recordDenial(entry);
  }

  /**
   * Get user effective permissions and resource assignments
   */
  public getUserEffectivePermissions(userId: string, roleCode: UserRoleCode): UserEffectivePermissions {
    return rbacRepository.getUserEffectivePermissions(userId, roleCode);
  }

  /**
   * Get all denial logs
   */
  public getDenialLogs(limit = 100): AuthorizationDenialLog[] {
    return rbacRepository.getDenialLogs(limit);
  }

  /**
   * Get the complete permission matrix
   */
  public getPermissionMatrix() {
    return rbacRepository.getPermissionMatrix();
  }

  /**
   * Get all available permissions
   */
  public getAllPermissions() {
    return rbacRepository.getAllPermissions();
  }

  /**
   * Get all role configurations
   */
  public getAllRoles() {
    return rbacRepository.getAllRoles();
  }
}

export const rbacService = RbacService.getInstance();
