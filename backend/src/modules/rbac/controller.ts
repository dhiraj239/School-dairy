/**
 * @file RBAC Controller
 * @module @school-diary/backend/modules/rbac/controller
 * @description API handlers for permission matrix queries, access evaluation simulations, denial audits, and protected test endpoints.
 */

import { Request, Response } from 'express';
import { rbacService } from './service.js';
import { rbacRepository } from './repository.js';
import { authRepository } from '../auth/repository.js';
import { authService } from '../auth/service.js';
import { UserRoleCode } from '../auth/types.js';
import { RbacTestSuiteResult } from './types.js';

export class RbacController {
  private static instance: RbacController;

  public static getInstance(): RbacController {
    if (!RbacController.instance) {
      RbacController.instance = new RbacController();
    }
    return RbacController.instance;
  }

  /**
   * GET /api/v1/rbac/permissions
   */
  public async getPermissions(req: Request, res: Response): Promise<void> {
    const permissions = rbacService.getAllPermissions();
    res.json({
      success: true,
      statusCode: 200,
      message: 'System permissions retrieved successfully.',
      data: {
        total: permissions.length,
        permissions,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * GET /api/v1/rbac/roles
   */
  public async getRoles(req: Request, res: Response): Promise<void> {
    const roles = rbacService.getAllRoles();
    res.json({
      success: true,
      statusCode: 200,
      message: 'System role configurations retrieved successfully.',
      data: {
        total: roles.length,
        roles,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * GET /api/v1/rbac/matrix
   */
  public async getPermissionMatrix(req: Request, res: Response): Promise<void> {
    const matrix = rbacService.getPermissionMatrix();
    res.json({
      success: true,
      statusCode: 200,
      message: 'RBAC Permission Matrix retrieved successfully.',
      data: {
        totalRules: matrix.length,
        matrix,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * GET /api/v1/rbac/user-permissions
   */
  public async getUserEffectivePermissions(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
        meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
      });
      return;
    }

    const effective = rbacService.getUserEffectivePermissions(req.user.userId, req.user.roleCode);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Effective user permissions retrieved.',
      data: effective,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * POST /api/v1/rbac/evaluate
   */
  public async evaluateAccess(req: Request, res: Response): Promise<void> {
    const { userId, roleCode, permission, requiredRole, resourceType, resourceId, context } = req.body;

    const evaluation = await rbacService.evaluateAccess(
      {
        userId: userId || req.user?.userId,
        roleCode: roleCode || req.user?.roleCode,
        permission,
        requiredRole,
        resourceType,
        resourceId,
        context,
      },
      {
        ip: req.ip || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'API-Client',
        url: req.originalUrl,
        method: req.method,
      }
    );

    res.json({
      success: true,
      statusCode: 200,
      message: evaluation.allowed ? 'Access authorization approved.' : 'Access authorization denied.',
      data: evaluation,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * GET /api/v1/rbac/denial-logs
   */
  public async getDenialLogs(req: Request, res: Response): Promise<void> {
    const limit = parseInt(req.query.limit as string || '100', 10);
    const logs = rbacService.getDenialLogs(limit);

    res.json({
      success: true,
      statusCode: 200,
      message: 'Authorization denial audit logs retrieved.',
      data: {
        total: logs.length,
        logs,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * DELETE /api/v1/rbac/denial-logs
   */
  public async clearDenialLogs(req: Request, res: Response): Promise<void> {
    rbacRepository.clearDenialLogs();
    res.json({
      success: true,
      statusCode: 200,
      message: 'Denial audit logs cleared.',
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  /**
   * POST /api/v1/rbac/run-test-suite
   * Automated 10-point test runner validating all Section 88 Business Rules and role matrix constraints
   */
  public async runTestSuite(req: Request, res: Response): Promise<void> {
    const testResults: RbacTestSuiteResult[] = [];

    // Test 1: Super Admin Wildcard Bypass
    const t1 = await rbacService.evaluateAccess({
      roleCode: 'SUPER_ADMIN',
      permission: 'schools:manage',
      resourceType: 'SECTION',
      resourceId: 'sec-gr5-a',
    });
    testResults.push({
      id: 'test-01-superadmin',
      name: 'Super Admin Unrestricted Access',
      category: 'Role Hierarchy',
      businessRule: 'PRD Section 7: Super Admin global bypass across all modules',
      testRole: 'SUPER_ADMIN',
      expectedStatus: 200,
      actualStatus: t1.allowed ? 200 : 403,
      passed: t1.allowed === true,
      reason: t1.message,
    });

    // Test 2: Student Blocked from Admin Permission
    const t2 = await rbacService.evaluateAccess({
      roleCode: 'STUDENT',
      permission: 'users:create',
    });
    testResults.push({
      id: 'test-02-student-admin-block',
      name: 'Student Blocked from User Provisioning',
      category: 'Permission Matrix',
      businessRule: 'PRD Section 11 & 15: Students cannot provision user accounts',
      testRole: 'STUDENT',
      expectedStatus: 403,
      actualStatus: t2.allowed ? 200 : 403,
      passed: t2.allowed === false && t2.code === 'FORBIDDEN_PERMISSION',
      reason: t2.message,
    });

    // Test 3: Parent Accessing Own Ward (Allowed)
    const t3 = await rbacService.evaluateAccess({
      userId: 'usr-par-01',
      roleCode: 'PARENT',
      permission: 'diary:view',
      resourceType: 'WARD',
      resourceId: 'usr-stu-01', // Aarav is linked to Suresh
    });
    testResults.push({
      id: 'test-03-parent-own-ward',
      name: 'Parent Authorized for Linked Ward (Aarav)',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 3: Parents can access linked wards records',
      testRole: 'PARENT',
      expectedStatus: 200,
      actualStatus: t3.allowed ? 200 : 403,
      passed: t3.allowed === true,
      reason: t3.message,
    });

    // Test 4: Parent Accessing Non-Ward (Denied)
    const t4 = await rbacService.evaluateAccess({
      userId: 'usr-par-01',
      roleCode: 'PARENT',
      permission: 'diary:view',
      resourceType: 'WARD',
      resourceId: 'usr-stu-other-99', // Unknown / unlinked student
    });
    testResults.push({
      id: 'test-04-parent-non-ward',
      name: 'Parent Blocked from Unlinked Student Record',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 3: Parents cannot access unlinked student records',
      testRole: 'PARENT',
      expectedStatus: 403,
      actualStatus: t4.allowed ? 200 : 403,
      passed: t4.allowed === false && t4.code === 'FORBIDDEN_RESOURCE_SCOPE',
      reason: t4.message,
    });

    // Test 5: Class Teacher Roll Call in Assigned Section (Allowed)
    const t5 = await rbacService.evaluateAccess({
      userId: 'usr-tch-01',
      roleCode: 'CLASS_TEACHER',
      permission: 'attendance:mark',
      resourceType: 'SECTION',
      resourceId: 'sec-gr5-a', // Assigned section
    });
    testResults.push({
      id: 'test-05-teacher-assigned-section',
      name: 'Class Teacher Marks Roll Call in Assigned Section 5A',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 1: Class teachers manage assigned classroom attendance',
      testRole: 'CLASS_TEACHER',
      expectedStatus: 200,
      actualStatus: t5.allowed ? 200 : 403,
      passed: t5.allowed === true,
      reason: t5.message,
    });

    // Test 6: Class Teacher Roll Call in Unassigned Section (Denied)
    const t6 = await rbacService.evaluateAccess({
      userId: 'usr-tch-01',
      roleCode: 'CLASS_TEACHER',
      permission: 'attendance:mark',
      resourceType: 'SECTION',
      resourceId: 'sec-gr6-a', // Unassigned section
    });
    testResults.push({
      id: 'test-06-teacher-unassigned-section',
      name: 'Class Teacher Blocked from Unassigned Section 6A',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 1: Class teachers cannot manage unassigned sections',
      testRole: 'CLASS_TEACHER',
      expectedStatus: 403,
      actualStatus: t6.allowed ? 200 : 403,
      passed: t6.allowed === false && t6.code === 'FORBIDDEN_RESOURCE_SCOPE',
      reason: t6.message,
    });

    // Test 7: Subject Teacher Posting Homework for Assigned Subject/Section (Allowed)
    const t7 = await rbacService.evaluateAccess({
      userId: 'usr-tch-02',
      roleCode: 'SUBJECT_TEACHER',
      permission: 'diary:create',
      resourceType: 'DIARY',
      context: {
        sectionId: 'sec-gr5-a',
        subjectId: 'sub-sci', // Vikram teaches Science in 5A
      },
    });
    testResults.push({
      id: 'test-07-subject-teacher-assigned-course',
      name: 'Subject Teacher Posts Homework for Assigned Course (5A Science)',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 2: Subject teachers post homework for assigned courses',
      testRole: 'SUBJECT_TEACHER',
      expectedStatus: 200,
      actualStatus: t7.allowed ? 200 : 403,
      passed: t7.allowed === true,
      reason: t7.message,
    });

    // Test 8: Subject Teacher Posting for Unassigned Course (Denied)
    const t8 = await rbacService.evaluateAccess({
      userId: 'usr-tch-02',
      roleCode: 'SUBJECT_TEACHER',
      permission: 'diary:create',
      resourceType: 'DIARY',
      context: {
        sectionId: 'sec-gr5-a',
        subjectId: 'sub-math', // Vikram does not teach Math in 5A
      },
    });
    testResults.push({
      id: 'test-08-subject-teacher-unassigned-course',
      name: 'Subject Teacher Blocked from Unassigned Course (5A Math)',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 2: Subject teachers cannot post homework for unassigned courses',
      testRole: 'SUBJECT_TEACHER',
      expectedStatus: 403,
      actualStatus: t8.allowed ? 200 : 403,
      passed: t8.allowed === false && t8.code === 'FORBIDDEN_RESOURCE_SCOPE',
      reason: t8.message,
    });

    // Test 9: Student Accessing Another Student Record (Denied)
    const t9 = await rbacService.evaluateAccess({
      userId: 'usr-stu-01',
      roleCode: 'STUDENT',
      permission: 'attendance:view',
      resourceType: 'STUDENT',
      resourceId: 'usr-stu-02', // Different student
    });
    testResults.push({
      id: 'test-09-student-peer-isolation',
      name: 'Student Blocked from Peer Academic Record',
      category: 'Resource Scope',
      businessRule: 'Section 88 Rule 4: Students strictly restricted to own academic records',
      testRole: 'STUDENT',
      expectedStatus: 403,
      actualStatus: t9.allowed ? 200 : 403,
      passed: t9.allowed === false && t9.code === 'FORBIDDEN_RESOURCE_SCOPE',
      reason: t9.message,
    });

    // Test 10: Inactive User Blocked Across All Operations
    const t10 = await rbacService.evaluateAccess({
      userId: 'usr-deactivated-01',
      roleCode: 'STUDENT',
      permission: 'diary:view',
    });
    testResults.push({
      id: 'test-10-inactive-user-blocked',
      name: 'Deactivated User Blocked from All Access',
      category: 'Account Lifecycle',
      businessRule: 'PRD Section 14 & 15: Deactivated accounts are strictly forbidden',
      testRole: 'STUDENT',
      expectedStatus: 403,
      actualStatus: t10.allowed ? 200 : 403,
      passed: t10.allowed === false && t10.code === 'ACCOUNT_INACTIVE',
      reason: t10.message,
    });

    const totalPassed = testResults.filter((r) => r.passed).length;
    const allPassed = totalPassed === testResults.length;

    res.json({
      success: true,
      statusCode: 200,
      message: allPassed
        ? 'All 10 RBAC compliance test assertions PASSED.'
        : `RBAC test suite completed: ${totalPassed}/${testResults.length} passed.`,
      data: {
        totalTests: testResults.length,
        passedCount: totalPassed,
        failedCount: testResults.length - totalPassed,
        allPassed,
        results: testResults,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  // --- Protected Demo Endpoints for Real Middleware Verification ---

  public async demoGetSectionDiary(req: Request, res: Response): Promise<void> {
    const { sectionId } = req.params;
    res.json({
      success: true,
      statusCode: 200,
      message: `Diary entries for Section [${sectionId}] accessed successfully.`,
      data: {
        sectionId,
        authorizedUser: req.user?.email,
        authorizedRole: req.user?.roleCode,
        mockEntries: [
          { id: 'dry-001', title: 'Fractions & Decimal Operations', subject: 'Mathematics', dueDate: '2026-08-21' },
          { id: 'dry-002', title: 'Photosynthesis Experiment Log', subject: 'Science', dueDate: '2026-08-24' },
        ],
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  public async demoPostDiary(req: Request, res: Response): Promise<void> {
    const { sectionId, subjectId, title, content, dueDate } = req.body;
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: `Homework entry created successfully by ${req.user?.roleCode}.`,
      data: {
        id: `dry-${Date.now().toString(36)}`,
        sectionId,
        subjectId,
        title,
        content,
        dueDate,
        author: req.user?.fullName,
        createdAt: new Date().toISOString(),
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  public async demoMarkAttendance(req: Request, res: Response): Promise<void> {
    const { sectionId, date, records } = req.body;
    res.json({
      success: true,
      statusCode: 200,
      message: `Attendance marked successfully for Section [${sectionId}] on [${date || 'Today'}].`,
      data: {
        sectionId,
        markedBy: req.user?.fullName,
        recordsProcessed: records ? records.length : 32,
        status: 'CONFIRMED',
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  public async demoGetStudentRecords(req: Request, res: Response): Promise<void> {
    const { studentId } = req.params;
    res.json({
      success: true,
      statusCode: 200,
      message: `Student records for [${studentId}] retrieved successfully.`,
      data: {
        studentId,
        accessedBy: req.user?.fullName,
        accessedRole: req.user?.roleCode,
        academicProfile: {
          rollNumber: '05-A-01',
          grade: 'Grade 5',
          section: 'Section A',
          attendancePercentage: '96.5%',
          activeLeaves: 0,
        },
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  public async demoSubmitLeave(req: Request, res: Response): Promise<void> {
    const { studentId, startDate, endDate, reason } = req.body;
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: `Leave application submitted for student [${studentId}].`,
      data: {
        leaveId: `lv-${Date.now().toString(36)}`,
        studentId,
        startDate,
        endDate,
        reason,
        status: 'PENDING_CLASS_TEACHER_APPROVAL',
        submittedBy: req.user?.fullName,
        submittedAt: new Date().toISOString(),
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }

  public async demoPublishCircular(req: Request, res: Response): Promise<void> {
    const { title, category, targetAudience, content } = req.body;
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: `School Circular published successfully by ${req.user?.fullName}.`,
      data: {
        circularId: `cir-${Date.now().toString(36)}`,
        title,
        category: category || 'GENERAL',
        targetAudience: targetAudience || 'ALL',
        content,
        publisher: req.user?.fullName,
        publishedAt: new Date().toISOString(),
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  }
}

export const rbacController = RbacController.getInstance();
