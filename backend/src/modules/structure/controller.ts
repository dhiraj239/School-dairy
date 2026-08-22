/**
 * @file School Structure HTTP Controller
 * @module @school-diary/backend/modules/structure/controller
 * @description Central API controller for School Structure endpoints with standardized PRD Section 47 response wrapping and Section 48 error handling.
 */

import { Request, Response } from 'express';
import { structureService, ServiceContext } from './service.js';

export class StructureController {
  private static getContext(req: any): ServiceContext {
    const user = req.user || {};
    return {
      actorId: user.userId || user.id || 'usr-admin-01',
      actorEmail: user.email || 'admin@oakridgeacademy.edu',
      actorRole: user.roleCode || 'SCHOOL_ADMIN',
      actorSchoolId: user.schoolId || 'sch-oakridge-001',
      actorName: user.name || `${user.firstName || 'Dr. Rajesh'} ${user.lastName || 'Sharma'}`,
      ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || '127.0.0.1',
      userAgent: req.headers['user-agent'] || 'Web Client',
    };
  }

  private static handleError(res: Response, err: any): void {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      statusCode,
      error: {
        code: err.code || 'STRUCTURE_OPERATION_FAILED',
        message: err.message || 'An error occurred while processing the school structure request.',
        details: err.details || [],
      },
      timestamp: new Date().toISOString(),
    });
  }

  // --- Schools ---
  public static async listSchools(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.getSchools(ctx);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Schools retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createSchool(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createSchool(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'School provisioned successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateSchool(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateSchool(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'School updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteSchool(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteSchool(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'School removed successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Academic Years ---
  public static async listAcademicYears(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = req.query.schoolId as string;
      const data = await structureService.getAcademicYears(ctx, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Academic years retrieved' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createAcademicYear(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createAcademicYear(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Academic year created successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateAcademicYear(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateAcademicYear(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Academic year updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteAcademicYear(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteAcademicYear(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Academic year deleted successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Classes & Sections ---
  public static async listClasses(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = req.query.schoolId as string;
      const data = await structureService.getClasses(ctx, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Classes retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createClass(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createClass(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Class created successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateClass(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateClass(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Class updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteClass(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteClass(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Class deleted successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async listSections(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const classId = req.query.classId as string;
      const schoolId = req.query.schoolId as string;
      const data = await structureService.getSections(ctx, classId, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Sections retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createSection(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createSection(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Section created successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateSection(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateSection(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Section updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteSection(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteSection(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Section deleted successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Subjects ---
  public static async listSubjects(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = req.query.schoolId as string;
      const classId = req.query.classId as string;
      const data = await structureService.getSubjects(ctx, schoolId, classId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Subjects retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createSubject(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createSubject(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Subject created successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateSubject(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateSubject(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Subject updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteSubject(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteSubject(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Subject deleted successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Teachers & Assignments ---
  public static async listTeachers(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = req.query.schoolId as string;
      const data = await structureService.getTeachers(ctx, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Teachers retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createTeacher(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createTeacher(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Teacher profile created successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateTeacher(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateTeacher(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Teacher profile updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteTeacher(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteTeacher(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Teacher profile deleted successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async listTeacherAssignments(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.getTeacherAssignments(ctx, req.query as any);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Teacher assignments retrieved' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createTeacherAssignment(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createTeacherAssignment(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Teacher assigned successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteTeacherAssignment(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteTeacherAssignment(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Teacher assignment removed' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Students & Enrollments ---
  public static async listStudents(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.getStudents(ctx, req.query as any);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Students retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createStudent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createStudent(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Student registered successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async updateStudent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.updateStudent(ctx, req.params.id, req.body);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Student updated successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async enrollStudent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.enrollStudent(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Student enrolled successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async getStudentEnrollments(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.getStudentEnrollmentHistory(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Student enrollment history retrieved' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async deleteStudent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.deleteStudent(ctx, req.params.id);
      res.status(200).json({ success: true, statusCode: 200, message: 'Student removed successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Parents & Ward Linking ---
  public static async listParents(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = req.query.schoolId as string;
      const data = await structureService.getParents(ctx, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Parents retrieved successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async createParent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.createParent(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Parent registered successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async linkParentToStudent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.linkParentToStudent(ctx, req.body);
      res.status(201).json({ success: true, statusCode: 201, data, message: 'Parent linked to ward successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async unlinkParentFromStudent(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      await structureService.unlinkParentFromStudent(ctx, req.params.linkId);
      res.status(200).json({ success: true, statusCode: 200, message: 'Ward link removed successfully' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  // --- Stats, Hierarchy & Test Suite ---
  public static async getStructureStats(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = req.query.schoolId as string;
      const data = await structureService.getStructureStats(ctx, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'Structure statistics retrieved' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async getSchoolHierarchy(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const schoolId = (req.query.schoolId as string) || req.params.schoolId;
      const data = await structureService.getSchoolHierarchy(ctx, schoolId);
      res.status(200).json({ success: true, statusCode: 200, data, message: 'School hierarchy retrieved' });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }

  public static async runStage6Tests(req: Request, res: Response): Promise<void> {
    try {
      const ctx = StructureController.getContext(req);
      const data = await structureService.runStage6TestSuite(ctx);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data,
        message: `Stage 6 School Structure Test Suite completed (${data.passedCount}/${data.totalTests} passed)`,
      });
    } catch (err: any) {
      StructureController.handleError(res, err);
    }
  }
}
