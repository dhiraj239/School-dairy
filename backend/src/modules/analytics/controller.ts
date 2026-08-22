/**
 * @file Analytics Controller
 * @module @school-diary/backend/modules/analytics/controller
 */

import { Request, Response, NextFunction } from 'express';
import { analyticsService } from './service.js';

class AnalyticsController {
  public async getMetrics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const metrics = await analyticsService.getSystemMetrics(user);

      res.json({
        success: true,
        statusCode: 200,
        data: metrics,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();
