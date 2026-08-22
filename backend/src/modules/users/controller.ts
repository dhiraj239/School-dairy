/**
 * @file User Management HTTP Controller
 * @module @school-diary/backend/modules/users/controller
 * @description Standardized API handler implementing PRD Section 47 (Response Structure) and Section 48 (Error Handling).
 */

import { Request, Response } from 'express';
import { userService, ServiceContext } from './service.js';
import { userRepository } from './repository.js';

export class UserController {
  /**
   * Helper to build ServiceContext from request
   */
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

  /**
   * List Users with search, filters, pagination
   * GET /api/v1/users
   */
  public static async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const result = await userService.listUsers(ctx, req.query);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
        message: 'Users retrieved successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Get User Statistics
   * GET /api/v1/users/stats
   */
  public static async getUserStats(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const stats = await userService.getUserStats(ctx);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: stats,
        message: 'User statistics retrieved successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Get Registered Schools
   * GET /api/v1/users/schools
   */
  public static async getSchools(req: Request, res: Response): Promise<void> {
    try {
      const schools = userRepository.getSchools();
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: schools,
        message: 'Schools retrieved successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Get User Detail by ID
   * GET /api/v1/users/:id
   */
  public static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const { id } = req.params;
      const user = await userService.getUserById(ctx, id);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: user,
        message: 'User detail retrieved successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Create New User
   * POST /api/v1/users
   */
  public static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const result = await userService.createUser(ctx, req.body);

      res.status(201).json({
        success: true,
        statusCode: 201,
        data: result,
        message: 'User created successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Update User
   * PUT /api/v1/users/:id
   */
  public static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const { id } = req.params;
      const updated = await userService.updateUser(ctx, id, req.body);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: updated,
        message: 'User updated successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Update User Status (Soft-Delete / Activation)
   * PATCH /api/v1/users/:id/status
   */
  public static async updateUserStatus(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const { id } = req.params;
      const updated = await userService.updateUserStatus(ctx, id, req.body);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: updated,
        message: `Account successfully ${updated.isActive ? 'activated' : 'deactivated'}`,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Admin-initiated Password Reset
   * POST /api/v1/users/:id/reset-password
   */
  public static async adminResetPassword(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const { id } = req.params;
      const result = await userService.adminResetPassword(ctx, id, req.body);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
        message: result.message,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Change User Role
   * PATCH /api/v1/users/:id/role
   */
  public static async changeUserRole(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const { id } = req.params;
      const updated = await userService.changeUserRole(ctx, id, req.body);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: updated,
        message: 'User role reassigned successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Get User Activity Logs
   * GET /api/v1/users/:id/activity
   */
  public static async getUserActivity(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const activity = userRepository.getUserActivity(id);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: activity,
        message: 'User activity logs retrieved successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Delete User (Guarded by Historical Records)
   * DELETE /api/v1/users/:id
   */
  public static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const { id } = req.params;
      const result = await userService.deleteUser(ctx, id);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
        message: result.message,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Run Stage 5 Test Suite
   * POST /api/v1/users/test-suite
   */
  public static async runTestSuite(req: Request, res: Response): Promise<void> {
    try {
      const ctx = UserController.getContext(req);
      const results = await userService.runTestSuite(ctx);

      const passedCount = results.filter((r) => r.passed).length;
      res.status(200).json({
        success: true,
        statusCode: 200,
        data: {
          totalTests: results.length,
          passedTests: passedCount,
          failedTests: results.length - passedCount,
          allPassed: passedCount === results.length,
          results,
        },
        message: `User Management test suite completed (${passedCount}/${results.length} passed)`,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      UserController.handleError(res, err);
    }
  }

  /**
   * Centralized Error Handler (PRD Section 48)
   */
  private static handleError(res: Response, err: any): void {
    const statusCode = err.statusCode || 500;
    const errorCode = err.code || 'INTERNAL_SERVER_ERROR';

    res.status(statusCode).json({
      success: false,
      statusCode,
      error: {
        code: errorCode,
        message: err.message || 'An unexpected server error occurred',
        details: err.details || undefined,
      },
      timestamp: new Date().toISOString(),
    });
  }
}
