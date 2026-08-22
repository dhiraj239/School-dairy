/**
 * @file Audit Logger Middleware
 * @module @school-diary/backend/middleware/auditLogger
 */

import { Request, Response, NextFunction } from 'express';
import { auditService } from '../modules/audit/service.js';
import { AuditActionType } from '../modules/audit/types.js';

export function recordAudit(action: AuditActionType, module: string, getDesc: (req: Request) => string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Run after response finishes or immediately
    next();
    try {
      const user = (req as any).user || { id: 'sys', name: 'System', role: 'SYSTEM' };
      await auditService.logAction({
        userId: user.id || user.userId,
        userName: user.name || user.fullName,
        userRole: user.role,
        action,
        module,
        description: getDesc(req),
        targetResource: module,
        ipAddress: req.ip || req.socket.remoteAddress,
        userAgent: req.get('user-agent'),
        status: 'SUCCESS',
      });
    } catch (err) {
      console.error('[AuditMiddleware Error]:', err);
    }
  };
}
