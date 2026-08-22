/**
 * @file Security Test Controller
 * @module @school-diary/backend/modules/security-test/controller
 */

import { Request, Response, NextFunction } from 'express';
import { securityTestService } from './service.js';

class SecurityTestController {
  public async runTests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const report = await securityTestService.runSecuritySuite(user);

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

export const securityTestController = new SecurityTestController();
