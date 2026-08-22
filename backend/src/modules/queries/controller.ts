/**
 * @file General Queries Request Controller
 * @module @school-diary/backend/modules/queries/controller
 * @description Express controller handlers for General Queries management API endpoints (PRD Section 37, 46, 47, 48).
 */

import { Request, Response, NextFunction } from 'express';
import { queryService } from './service.js';

export class QueryController {
  /**
   * GET /api/v1/queries
   * Retrieve list of queries with authorization-aware filtering and stats
   */
  async getQueries(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };
      const result = await queryService.getQueries(user, req.query);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result.queries,
        pagination: result.pagination,
        stats: result.stats,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/queries/staff-list
   * Retrieve assignable teachers and administrative staff
   */
  async getAssignableStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const staff = await queryService.getAssignableStaff();
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: staff,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/queries/:id
   * Retrieve single query by ID along with its threaded responses
   */
  async getQueryById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };
      const data = await queryService.getQueryById(req.params.id, user);
      res.status(200).json({
        success: true,
        statusCode: 200,
        data,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/queries
   * Submit a new general query
   */
  async createQuery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const query = await queryService.createQuery(req.body, user);
      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Query submitted successfully',
        data: query,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/queries/:id/assign
   * Assign query to a staff member or department (Admins only)
   */
  async assignQuery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const query = await queryService.assignQuery(req.params.id, req.body, user);
      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Query assigned successfully',
        data: query,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/queries/:id/responses
   * Add a response or reply to a query thread
   */
  async respondToQuery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const response = await queryService.respondToQuery(req.params.id, req.body, user);
      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Response posted successfully',
        data: response,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/queries/:id/status
   * Update query status (Resolve, Close, Reopen)
   */
  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const query = await queryService.updateStatus(req.params.id, req.body, user);
      res.status(200).json({
        success: true,
        statusCode: 200,
        message: `Query status updated to ${query.status}`,
        data: query,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/v1/queries/:id
   * Delete a query (Admins only)
   */
  async deleteQuery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user;
      const result = await queryService.deleteQuery(req.params.id, user);
      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Query deleted successfully',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const queryController = new QueryController();
