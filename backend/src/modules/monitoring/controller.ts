/**
 * @file Monitoring Controller (Stage 24)
 * @module @school-diary/backend/modules/monitoring/controller
 */

import { Request, Response, NextFunction } from 'express';
import { monitoringService } from './service.js';

class MonitoringController {
  public async getDashboardData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const report = await monitoringService.getMonitoringReport(user);

      res.json({
        success: true,
        statusCode: 200,
        data: report,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const monitoringController = new MonitoringController();
