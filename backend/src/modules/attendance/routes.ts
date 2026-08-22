/**
 * @file Attendance Module Routes
 * @module @school-diary/backend/modules/attendance/routes
 * @description API route definitions for Attendance Management (/api/v1/attendance) supporting roll-call, audited updates, parent/student access, and test suites (PRD Sections 27, 45, 51, 68, 85, 88).
 */

import { Router } from 'express';
import { AttendanceController } from './controller.js';
import { authenticateToken, requireRoles } from '../../middleware/auth.js';

export const attendanceRoutes = Router();

const requireFaculty = requireRoles('SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER');
const requireAdminOrClassTeacher = requireRoles('SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER');

// 1. Automated Stage 7 Test Suite
attendanceRoutes.post('/test-suite/run', authenticateToken, requireAdminOrClassTeacher, AttendanceController.runStage7TestSuite);

// 2. Student Self Attendance Portal
attendanceRoutes.get('/me', authenticateToken, AttendanceController.getMyAttendance);

// 3. Parent Guardian Wards Attendance Portal
attendanceRoutes.get('/parent/wards', authenticateToken, AttendanceController.getParentWardsAttendance);

// 4. Section Daily Roll-Call & Breakdown
attendanceRoutes.get('/sections/:sectionId/daily', authenticateToken, AttendanceController.getSectionDailySummary);

// 5. Student Specific Attendance Profile
attendanceRoutes.get('/students/:studentId', authenticateToken, AttendanceController.getStudentAttendance);

// 6. Audit Trail Logs (PRD Section 51, Rule 6)
attendanceRoutes.get('/audit-logs', authenticateToken, requireAdminOrClassTeacher, AttendanceController.getAuditLogs);

// 7. Bulk Roll-Call Submission (PRD Section 27)
attendanceRoutes.post('/bulk', authenticateToken, requireFaculty, AttendanceController.recordBulkAttendance);

// 8. Audited Past Record Modification (PRD Section 51, Rule 6)
attendanceRoutes.put('/:id', authenticateToken, requireFaculty, AttendanceController.updateAttendanceRecord);

// 9. List and Filter All Attendance Records
attendanceRoutes.get('/', authenticateToken, AttendanceController.listAttendanceRecords);
