/**
 * @file Results Management Controller
 * @module @school-diary/backend/modules/results/controller
 * @description HTTP Request Handlers for Marks Entry, Result Validation Workflow, Grade Cards, and Audit Overrides (PRD Sections 35, 46, 47, 48, 66).
 */

import { Request, Response, NextFunction } from 'express';
import { ResultService } from './service.js';

export class ResultController {
  private static service = ResultService.getInstance();

  /**
   * Helper: Extract authenticated user or default fallback
   */
  private static getUserFromRequest(req: Request) {
    const headerUserId = req.headers['x-user-id'] as string;
    const headerRole = req.headers['x-user-role'] as string;
    const headerName = req.headers['x-user-name'] as string;
    const headerEmail = req.headers['x-user-email'] as string;
    const headerSchoolId = req.headers['x-school-id'] as string;

    if (headerUserId || headerRole) {
      return {
        id: headerUserId || 'usr-admin-01',
        name: headerName || 'Institutional User',
        email: headerEmail || 'user@oakridgeacademy.edu',
        role: headerRole || 'SCHOOL_ADMIN',
        schoolId: headerSchoolId || 'sch-oakridge-001',
      };
    }

    return (
      (req as any).user || {
        id: 'usr-admin-01',
        name: 'Institutional Admin',
        email: 'admin@oakridgeacademy.edu',
        role: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      }
    );
  }

  /**
   * GET /api/v1/results
   */
  public static async getResults(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const query = {
        ...req.query,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        isPublished: req.query.isPublished !== undefined ? req.query.isPublished === 'true' : undefined,
      };

      const result = await ResultController.service.getResults(query, user);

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
   * GET /api/v1/results/stats
   */
  public static async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const result = await ResultController.service.getResults({ limit: 1 }, user);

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
   * GET /api/v1/results/:id
   */
  public static async getResultById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const result = await ResultController.service.getResultById(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/results/marks
   * Enter or update student marks for a subject
   */
  public static async enterMarks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const result = await ResultController.service.enterMarks(req.body, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Marks recorded successfully with automatic grade calculation.',
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/results/:id/validate
   * Workflow transition: ENTERED -> VALIDATED
   */
  public static async validateResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const result = await ResultController.service.validateResult(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Results successfully validated and checked for completeness.',
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/results/:id/approve
   * Workflow transition: VALIDATED -> APPROVED
   */
  public static async approveResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const result = await ResultController.service.approveResult(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Results approved for institutional publication.',
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/results/:id/publish
   * Workflow transition: APPROVED -> PUBLISHED
   */
  public static async publishResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const result = await ResultController.service.publishResult(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Results published successfully. Notifications broadcasted to students and parents.',
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/results/students/:studentId/report-card
   * Generate official Grade Card / Marksheet for an examination
   */
  public static async getStudentReportCard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const { studentId } = req.params;
      const examinationId = req.query.examinationId as string;

      if (!examinationId) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          error: {
            code: 'BAD_REQUEST',
            message: 'Query parameter "examinationId" is required.',
          },
        });
        return;
      }

      const reportCard = await ResultController.service.getStudentReportCard(examinationId, studentId, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: reportCard,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/results/students/:studentId/history
   * Get historical academic report cards
   */
  public static async getStudentResultsHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ResultController.getUserFromRequest(req);
      const { studentId } = req.params;

      const history = await ResultController.service.getStudentResultsHistory(studentId, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: history,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }
}
