/**
 * @file Attendance Module HTTP Controllers
 * @module @school-diary/backend/modules/attendance/controller
 * @description Request handlers for daily roll-calls, student/parent portals, audited modifications, statistics, and test suites (PRD Sections 27, 45, 51, 68, 85, 88).
 */

import { Request, Response, NextFunction } from 'express';
import { AttendanceService } from './service.js';
import { RecordBulkAttendanceDTO, UpdateAttendanceDTO, AttendanceFilterQuery } from './types.js';

export class AttendanceController {
  private static service = AttendanceService.getInstance();

  /**
   * POST /api/v1/attendance/bulk
   * Mark attendance for an entire class section at once (PRD Section 27)
   */
  public static async recordBulkAttendance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const dto: RecordBulkAttendanceDTO = req.body;

      const result = await AttendanceController.service.recordBulkAttendance(dto, {
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        role: user.roleCode,
        ip: req.ip,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: result.message,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/v1/attendance/:id
   * Modify past attendance record with mandatory audit reason (PRD Section 51, Rule 6)
   */
  public static async updateAttendanceRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const user = (req as any).user;
      const dto: UpdateAttendanceDTO = req.body;

      const record = await AttendanceController.service.updateAttendanceRecord(id, dto, {
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        role: user.roleCode,
        ip: req.ip,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Attendance record updated successfully with audit trail.',
        data: record,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/attendance
   * List and filter attendance records with pagination
   */
  public static async listAttendanceRecords(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const query: AttendanceFilterQuery = {
        schoolId: req.query.schoolId as string,
        academicYearId: req.query.academicYearId as string,
        classId: req.query.classId as string,
        sectionId: req.query.sectionId as string,
        studentId: req.query.studentId as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        status: req.query.status as any,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 50,
      };

      const result = await AttendanceController.service.getAttendanceRecords(query, {
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        role: user.roleCode,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result.records,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/attendance/sections/:sectionId/daily
   * Retrieve daily section roll-call status and student breakdown
   */
  public static async getSectionDailySummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sectionId } = req.params;
      const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
      const academicYearId = req.query.academicYearId as string;
      const user = (req as any).user;

      const summary = await AttendanceController.service.getSectionDailySummary(sectionId, date, academicYearId, {
        id: user.id,
        role: user.roleCode,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: summary,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/attendance/students/:studentId
   * Retrieve student attendance history, statistics, and monthly trends
   */
  public static async getStudentAttendance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;
      const academicYearId = req.query.academicYearId as string;
      const user = (req as any).user;

      const profile = await AttendanceController.service.getStudentAttendanceProfile(studentId, academicYearId, {
        id: user.id,
        role: user.roleCode,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: profile,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/attendance/me
   * Retrieve logged in student pupil attendance history
   */
  public static async getMyAttendance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const academicYearId = req.query.academicYearId as string;

      // Locate student by userId
      const structureRepo = (await import('../structure/repository.js')).StructureRepository.getInstance();
      const studentProfile = await structureRepo.getStudentByUserId(user.id);

      if (!studentProfile) {
        res.status(404).json({
          success: false,
          statusCode: 404,
          error: {
            code: 'STUDENT_RECORD_NOT_FOUND',
            message: 'No student academic profile is linked to this authenticated account.',
          },
        });
        return;
      }

      const profile = await AttendanceController.service.getStudentAttendanceProfile(studentProfile.id, academicYearId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: profile,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/attendance/parent/wards
   * Retrieve logged in parent guardian's linked wards attendance summary
   */
  public static async getParentWardsAttendance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const academicYearId = req.query.academicYearId as string;

      const result = await AttendanceController.service.getParentWardsOverview(user.id, academicYearId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/attendance/audit-logs
   * Retrieve attendance audit logs with filtering
   */
  public static async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filter = {
        schoolId: req.query.schoolId as string,
        studentId: req.query.studentId as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 100,
      };

      const logs = await AttendanceController.service.getAuditLogs(filter);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: logs,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/attendance/test-suite/run
   * Execute Stage 7 automated validation and authorization test suite
   */
  public static async runStage7TestSuite(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const results = await AttendanceController.service.runStage7TestSuite();

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: results,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }
}
