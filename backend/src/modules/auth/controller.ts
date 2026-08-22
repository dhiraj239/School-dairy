/**
 * @file Authentication Controller & Request Handlers
 * @module @school-diary/backend/modules/auth/controller
 * @description HTTP handlers implementing standard API response envelopes (PRD Section 47) and error codes (PRD Section 48).
 */

import { Request, Response } from 'express';
import { AuthValidator } from './validator.js';
import { authService, AuthService } from './service.js';
import { authRepository } from './repository.js';
import { StandardApiResponse } from './types.js';

export class AuthController {
  private service: AuthService;

  constructor(service: AuthService = authService) {
    this.service = service;
  }

  private sendResponse<T>(res: Response, statusCode: number, message: string, data?: T): void {
    const response: StandardApiResponse<T> = {
      success: true,
      statusCode,
      message,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    };
    res.status(statusCode).json(response);
  }

  private sendError(
    res: Response,
    statusCode: number,
    code: string,
    message: string,
    details?: Array<{ field?: string; message: string; code?: string }>
  ): void {
    const response: StandardApiResponse = {
      success: false,
      statusCode,
      message,
      error: {
        code,
        message,
        details,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    };
    res.status(statusCode).json(response);
  }

  private getClientContext(req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || req.ip || '127.0.0.1';
    const userAgent = (req.headers['user-agent'] as string) || 'Web Client';
    return { ip, userAgent };
  }

  /**
   * POST /api/v1/auth/register
   */
  public register = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = AuthValidator.validateRegistration(req.body);
      if (!validation.isValid || !validation.data) {
        this.sendError(res, 400, 'VALIDATION_FAILED', 'Input validation failed. Please check form fields.', validation.errors);
        return;
      }

      const { ip, userAgent } = this.getClientContext(req);
      const result = await this.service.register(validation.data, ip, userAgent);

      this.sendResponse(res, 201, 'User account registered successfully.', result);
    } catch (error: any) {
      const status = error.statusCode || 500;
      this.sendError(res, status, error.code || 'REGISTRATION_FAILED', error.message || 'Failed to register account.', error.details);
    }
  };

  /**
   * POST /api/v1/auth/login
   */
  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = AuthValidator.validateLogin(req.body);
      if (!validation.isValid || !validation.data) {
        this.sendError(res, 400, 'VALIDATION_FAILED', 'Please provide valid credentials.', validation.errors);
        return;
      }

      const { ip, userAgent } = this.getClientContext(req);
      const result = await this.service.login(validation.data, ip, userAgent);

      this.sendResponse(res, 200, 'Authentication successful.', result);
    } catch (error: any) {
      const status = error.statusCode || 500;
      this.sendError(res, status, error.code || 'AUTHENTICATION_FAILED', error.message || 'Authentication failed.');
    }
  };

  /**
   * POST /api/v1/auth/logout
   */
  public logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const sessionId = req.sessionId || req.body?.sessionId;
      const userId = req.user?.userId;
      const { ip, userAgent } = this.getClientContext(req);

      if (sessionId) {
        await this.service.logout(sessionId, userId, ip, userAgent);
      }

      this.sendResponse(res, 200, 'User logged out successfully. Session invalidated.');
    } catch (error: any) {
      const status = error.statusCode || 500;
      this.sendError(res, status, error.code || 'LOGOUT_FAILED', error.message || 'Logout failed.');
    }
  };

  /**
   * POST /api/v1/auth/refresh
   */
  public refresh = async (req: Request, res: Response): Promise<void> => {
    try {
      const refreshToken = req.body?.refreshToken;
      if (!refreshToken || typeof refreshToken !== 'string') {
        this.sendError(res, 400, 'MISSING_REFRESH_TOKEN', 'Refresh token is required in request body.');
        return;
      }

      const { ip, userAgent } = this.getClientContext(req);
      const result = await this.service.refreshAccessToken(refreshToken, ip, userAgent);

      this.sendResponse(res, 200, 'Token refreshed successfully.', result);
    } catch (error: any) {
      const status = error.statusCode || 401;
      this.sendError(res, status, error.code || 'REFRESH_FAILED', error.message || 'Token refresh failed.');
    }
  };

  /**
   * POST /api/v1/auth/forgot-password
   */
  public forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = AuthValidator.validateForgotPassword(req.body);
      if (!validation.isValid || !validation.data) {
        this.sendError(res, 400, 'VALIDATION_FAILED', 'Valid registered email address is required.', validation.errors);
        return;
      }

      const { ip, userAgent } = this.getClientContext(req);
      const result = await this.service.requestPasswordReset(validation.data.email, ip, userAgent);

      this.sendResponse(res, 200, result.message, result);
    } catch (error: any) {
      const status = error.statusCode || 500;
      this.sendError(res, status, error.code || 'REQUEST_FAILED', error.message || 'Failed to process password reset request.');
    }
  };

  /**
   * POST /api/v1/auth/reset-password
   */
  public resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = AuthValidator.validateResetPassword(req.body);
      if (!validation.isValid || !validation.data) {
        this.sendError(res, 400, 'VALIDATION_FAILED', 'Invalid password reset input.', validation.errors);
        return;
      }

      const { ip, userAgent } = this.getClientContext(req);
      const result = await this.service.resetPassword(validation.data.token, validation.data.newPassword, ip, userAgent);

      this.sendResponse(res, 200, result.message);
    } catch (error: any) {
      const status = error.statusCode || 400;
      this.sendError(res, status, error.code || 'RESET_FAILED', error.message || 'Failed to reset password.');
    }
  };

  /**
   * POST /api/v1/auth/change-password
   */
  public changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        this.sendError(res, 401, 'UNAUTHORIZED', 'Authentication required.');
        return;
      }

      const validation = AuthValidator.validateChangePassword(req.body);
      if (!validation.isValid || !validation.data) {
        this.sendError(res, 400, 'VALIDATION_FAILED', 'Invalid change password inputs.', validation.errors);
        return;
      }

      const { ip, userAgent } = this.getClientContext(req);
      const result = await this.service.changePassword(
        req.user.userId,
        validation.data.currentPassword,
        validation.data.newPassword,
        ip,
        userAgent
      );

      this.sendResponse(res, 200, result.message);
    } catch (error: any) {
      const status = error.statusCode || 400;
      this.sendError(res, status, error.code || 'PASSWORD_CHANGE_FAILED', error.message || 'Failed to update password.', error.details);
    }
  };

  /**
   * GET /api/v1/auth/me
   */
  public getMe = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        this.sendError(res, 401, 'UNAUTHORIZED', 'Authentication required.');
        return;
      }

      const profile = await this.service.getProfile(req.user.userId);
      this.sendResponse(res, 200, 'User profile retrieved.', profile);
    } catch (error: any) {
      const status = error.statusCode || 500;
      this.sendError(res, status, error.code || 'PROFILE_FETCH_FAILED', error.message || 'Failed to fetch user profile.');
    }
  };

  /**
   * PATCH /api/v1/auth/users/:id/status
   */
  public setAccountStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const targetUserId = req.params.id;
      const isActive = req.body?.isActive;

      if (typeof isActive !== 'boolean') {
        this.sendError(res, 400, 'INVALID_PAYLOAD', 'isActive must be a boolean (true/false).');
        return;
      }

      const adminUserId = req.user?.userId || 'system-admin';
      const { ip, userAgent } = this.getClientContext(req);

      const updated = await this.service.setAccountStatus(targetUserId, isActive, adminUserId, ip, userAgent);
      this.sendResponse(res, 200, `Account ${isActive ? 'activated' : 'deactivated'} successfully.`, updated);
    } catch (error: any) {
      const status = error.statusCode || 500;
      this.sendError(res, status, error.code || 'STATUS_UPDATE_FAILED', error.message || 'Failed to update account status.');
    }
  };

  /**
   * GET /api/v1/auth/sessions
   */
  public getActiveSessions = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        this.sendError(res, 401, 'UNAUTHORIZED', 'Authentication required.');
        return;
      }

      const sessions = await authRepository.getUserActiveSessions(req.user.userId);
      this.sendResponse(res, 200, 'Active sessions retrieved.', sessions);
    } catch (error: any) {
      this.sendError(res, 500, 'SESSION_FETCH_FAILED', 'Failed to retrieve active sessions.');
    }
  };

  /**
   * DELETE /api/v1/auth/sessions/:sessionId
   */
  public revokeSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const sessionId = req.params.sessionId;
      const success = await authRepository.invalidateSession(sessionId);

      if (success) {
        authRepository.createAuditLog({
          schoolId: req.user?.schoolId,
          userId: req.user?.userId,
          userEmail: req.user?.email,
          eventType: 'SESSION_REVOKED',
          description: `Session ${sessionId} was manually terminated by user`,
          ipAddress: (req.headers['x-forwarded-for'] as string) || req.ip || '127.0.0.1',
          userAgent: (req.headers['user-agent'] as string) || 'Web Client',
          status: 'SUCCESS',
        });
        this.sendResponse(res, 200, 'Session terminated successfully.');
      } else {
        this.sendError(res, 404, 'SESSION_NOT_FOUND', 'Session not found or already revoked.');
      }
    } catch (error: any) {
      this.sendError(res, 500, 'SESSION_REVOCATION_FAILED', 'Failed to revoke session.');
    }
  };

  /**
   * GET /api/v1/auth/audit-logs
   */
  public getAuditLogs = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 100;
      const userId = req.query.userId as string | undefined;
      const logs = authRepository.getAuditLogs(limit, userId);

      this.sendResponse(res, 200, 'Audit logs retrieved.', logs);
    } catch (error: any) {
      this.sendError(res, 500, 'AUDIT_FETCH_FAILED', 'Failed to fetch audit logs.');
    }
  };

  /**
   * GET /api/v1/auth/test-accounts
   */
  public getTestAccounts = async (_req: Request, res: Response): Promise<void> => {
    try {
      const testAccounts = await this.service.getTestAccounts();
      this.sendResponse(res, 200, 'Pre-configured test accounts retrieved.', testAccounts);
    } catch (error: any) {
      this.sendError(res, 500, 'ACCOUNTS_FETCH_FAILED', 'Failed to fetch test accounts.');
    }
  };
}

export const authController = new AuthController();
