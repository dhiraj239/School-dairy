/**
 * @file Examinations Controller
 * @module @school-diary/backend/modules/examinations/controller
 * @description HTTP Request handlers for Examination CRUD, status transitions, hall tickets, and stats (PRD Sections 34, 46, 47, 48).
 */

import { Request, Response, NextFunction } from 'express';
import { examinationService } from './service.js';

export class ExaminationController {
  /**
   * GET /api/v1/examinations
   */
  async getExaminations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const result = await examinationService.getExaminations(user, req.query);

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
   * GET /api/v1/examinations/stats
   */
  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const result = await examinationService.getExaminations(user, { limit: 1 });

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result.stats,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/examinations/:id
   */
  async getExaminationById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const examination = await examinationService.getExaminationById(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: examination,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/examinations
   */
  async createExamination(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const newExam = await examinationService.createExamination(req.body, user);

      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Examination created and scheduled successfully.',
        data: newExam,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/v1/examinations/:id
   */
  async updateExamination(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const updated = await examinationService.updateExamination(req.params.id, req.body, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Examination updated successfully.',
        data: updated,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/examinations/:id/status
   */
  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const status = req.body.status;
      if (!status) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          error: { code: 'INVALID_STATUS', message: 'Status field is required' },
        });
        return;
      }

      const updated = await examinationService.updateStatus(req.params.id, status, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: `Examination status updated to ${status}.`,
        data: updated,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/v1/examinations/:id
   */
  async deleteExamination(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      await examinationService.deleteExamination(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Examination deleted successfully.',
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/examinations/:id/hall-ticket
   */
  async getHallTicket(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const studentId = req.query.studentId as string;
      const hallTicket = await examinationService.getHallTicket(req.params.id, user, studentId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: hallTicket,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const examinationController = new ExaminationController();
