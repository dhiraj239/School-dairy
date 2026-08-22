/**
 * @file Audit Log Controller
 * @module @school-diary/backend/modules/audit/controller
 */

import { Request, Response, NextFunction } from 'express';
import { auditService } from './service.js';

class AuditController {
  public async getLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const { userId, action, module, startDate, endDate, search, page, limit } = req.query;

      const result = await auditService.getAuditLogs(
        {
          userId: userId as string,
          action: action as string,
          module: module as string,
          startDate: startDate as string,
          endDate: endDate as string,
          search: search as string,
          page: page ? parseInt(page as string, 10) : 1,
          limit: limit ? parseInt(limit as string, 10) : 50,
        },
        user
      );

      res.json({
        success: true,
        statusCode: 200,
        data: result.logs,
        meta: {
          total: result.total,
          page: page ? parseInt(page as string, 10) : 1,
          limit: limit ? parseInt(limit as string, 10) : 50,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public async getLogById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const { id } = req.params;
      const log = await auditService.getLogDetail(id, user);

      res.json({
        success: true,
        statusCode: 200,
        data: log,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (error) {
      next(error);
    }
  }

  public async exportLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const result = await auditService.getAuditLogs({}, user);

      // Log export action
      await auditService.logAction({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'DATA_EXPORT',
        module: 'AUDIT',
        description: 'Exported compliance audit logs report.',
        targetResource: 'AuditLogs',
        status: 'SUCCESS',
      });

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=audit-logs-export.json');
      res.json({
        success: true,
        exportedAt: new Date().toISOString(),
        totalRecords: result.total,
        records: result.logs,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const auditController = new AuditController();
