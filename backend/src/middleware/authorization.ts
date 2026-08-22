/**
 * @file RBAC Role & Permission Authorization Middleware
 * @module @school-diary/backend/middleware/authorization
 * @description Intercepts requests, evaluates role and permission policies, and automatically audits authorization denials (PRD Section 13, 51, 88).
 */

import { Request, Response, NextFunction } from 'express';
import { UserRoleCode } from '../modules/auth/types.js';
import { roleHasPermission } from '../config/roles.js';
import { rbacService } from '../modules/rbac/service.js';

/**
 * Middleware: Require one or more specific roles
 */
export function requireRole(...allowedRoles: UserRoleCode[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication is required before accessing this endpoint.',
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
      return;
    }

    const { roleCode, userId, email } = req.user;

    // Super admin wildcard pass
    if (roleCode === 'SUPER_ADMIN') {
      return next();
    }

    if (!allowedRoles.includes(roleCode)) {
      // PRD Section 51 & Rule 8: Audit log denial
      rbacService.logDenial({
        userId,
        userEmail: email,
        roleCode,
        ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'Unknown',
        attemptedUrl: req.originalUrl || req.url,
        httpMethod: req.method,
        requiredRoles: allowedRoles,
        denialReason: `User role [${roleCode}] does not have required role [${allowedRoles.join(', ')}]`,
        businessRule: 'RBAC Role Enforcement (PRD Section 13)',
      });

      res.status(403).json({
        success: false,
        statusCode: 403,
        error: {
          code: 'FORBIDDEN_ROLE',
          message: `Access denied. Requires one of role(s): [${allowedRoles.join(', ')}]. Current role: [${roleCode}].`,
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
      return;
    }

    next();
  };
}

/**
 * Middleware: Require a specific granular permission code (e.g. 'attendance:mark')
 */
export function requirePermission(...requiredPermissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication is required to perform this action.',
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
      return;
    }

    const { roleCode, userId, email } = req.user;

    // Super admin wildcard pass
    if (roleCode === 'SUPER_ADMIN') {
      return next();
    }

    // Check all required permissions
    for (const perm of requiredPermissions) {
      const hasPerm = roleHasPermission(roleCode, perm);
      if (!hasPerm) {
        // Audit denial
        rbacService.logDenial({
          userId,
          userEmail: email,
          roleCode,
          ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
          userAgent: req.headers['user-agent'] || 'Unknown',
          attemptedUrl: req.originalUrl || req.url,
          httpMethod: req.method,
          requiredPermission: perm,
          denialReason: `User role [${roleCode}] lacks permission [${perm}]`,
          businessRule: 'Granular Permission Enforcement (PRD Section 13)',
        });

        res.status(403).json({
          success: false,
          statusCode: 403,
          error: {
            code: 'FORBIDDEN_PERMISSION',
            message: `Forbidden: Your role [${roleCode}] does not have required permission [${perm}].`,
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
          },
        });
        return;
      }
    }

    next();
  };
}

/**
 * Middleware: Require at least ONE of the specified permission codes
 */
export function requireAnyPermission(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication is required.',
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
      return;
    }

    const { roleCode, userId, email } = req.user;

    if (roleCode === 'SUPER_ADMIN') {
      return next();
    }

    const hasAny = permissions.some((p) => roleHasPermission(roleCode, p));
    if (!hasAny) {
      rbacService.logDenial({
        userId,
        userEmail: email,
        roleCode,
        ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'Unknown',
        attemptedUrl: req.originalUrl || req.url,
        httpMethod: req.method,
        denialReason: `User role [${roleCode}] lacks any of permissions [${permissions.join(', ')}]`,
        businessRule: 'RBAC Any Permission Gate (PRD Section 13)',
      });

      res.status(403).json({
        success: false,
        statusCode: 403,
        error: {
          code: 'FORBIDDEN_PERMISSION',
          message: `Forbidden: Requires at least one of permissions: [${permissions.join(', ')}].`,
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
      return;
    }

    next();
  };
}
