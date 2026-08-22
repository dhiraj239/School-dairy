/**
 * @file RBAC Routes Configuration
 * @module @school-diary/backend/modules/rbac/routes
 * @description REST API routing for RBAC permissions, role definitions, access evaluation, and protected demo endpoints.
 */

import { Router } from 'express';
import { rbacController } from './controller.js';
import { authenticateToken, optionalAuth } from '../../middleware/auth.js';
import { requireRole, requirePermission } from '../../middleware/authorization.js';
import {
  enforceStudentOrWardScope,
  enforceClassTeacherSectionScope,
  enforceSubjectTeacherScope,
} from '../../middleware/resourceAccess.js';

export const rbacRoutes = Router();

// Public / Unauthenticated Metadata Discovery
rbacRoutes.get('/permissions', rbacController.getPermissions);
rbacRoutes.get('/roles', rbacController.getRoles);
rbacRoutes.get('/matrix', rbacController.getPermissionMatrix);

// Access Simulation & Test Suite (can run anonymously or with auth context)
rbacRoutes.post('/evaluate', optionalAuth, rbacController.evaluateAccess);
rbacRoutes.post('/run-test-suite', rbacController.runTestSuite);

// Authenticated Effective Permissions
rbacRoutes.get('/user-permissions', authenticateToken, rbacController.getUserEffectivePermissions);

// Denial Logs Audit Inspection (Super Admin & School Admin only)
rbacRoutes.get(
  '/denial-logs',
  authenticateToken,
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'),
  rbacController.getDenialLogs
);

rbacRoutes.delete(
  '/denial-logs',
  authenticateToken,
  requireRole('SUPER_ADMIN'),
  rbacController.clearDenialLogs
);

// --- Protected Demo Endpoints for Real Middleware Verification ---

// 1. Diary Reading: Requires 'diary:view'
rbacRoutes.get(
  '/demo/diary/section/:sectionId',
  authenticateToken,
  requirePermission('diary:view'),
  rbacController.demoGetSectionDiary
);

// 2. Diary Creation: Requires 'diary:create' + Subject Teacher assignment validation (Rule 2)
rbacRoutes.post(
  '/demo/diary/post',
  authenticateToken,
  requirePermission('diary:create'),
  enforceSubjectTeacherScope('sectionId', 'subjectId'),
  rbacController.demoPostDiary
);

// 3. Attendance Marking: Requires 'attendance:mark' + Class Teacher section assignment (Rule 1)
rbacRoutes.post(
  '/demo/attendance/mark',
  authenticateToken,
  requirePermission('attendance:mark'),
  enforceClassTeacherSectionScope('sectionId'),
  rbacController.demoMarkAttendance
);

// 4. Student Academic Records: Enforces Parent Ward Isolation (Rule 3) & Student Self Isolation (Rule 4)
rbacRoutes.get(
  '/demo/students/:studentId/records',
  authenticateToken,
  enforceStudentOrWardScope('studentId'),
  rbacController.demoGetStudentRecords
);

// 5. Leave Submission: Requires 'leaves:submit' + Ward/Self verification (Rule 3 & 4)
rbacRoutes.post(
  '/demo/leaves/submit',
  authenticateToken,
  requirePermission('leaves:submit'),
  enforceStudentOrWardScope('studentId'),
  rbacController.demoSubmitLeave
);

// 6. Circulars Publishing: Requires 'circulars:publish' (Super Admin / School Admin)
rbacRoutes.post(
  '/demo/circulars/publish',
  authenticateToken,
  requirePermission('circulars:publish'),
  rbacController.demoPublishCircular
);
