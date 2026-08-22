/**
 * @file Performance Controller (Stage 22)
 * @module @school-diary/backend/modules/performance/controller
 */

import { Request, Response, NextFunction } from 'express';
import { performanceService } from './service.js';

class PerformanceController {
  public async runBenchmarks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const report = await performanceService.runPerformanceSuite(user);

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

export const performanceController = new PerformanceController();
