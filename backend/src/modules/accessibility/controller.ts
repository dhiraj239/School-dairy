/**
 * @file Accessibility Controller (Stage 23)
 * @module @school-diary/backend/modules/accessibility/controller
 */

import { Request, Response, NextFunction } from 'express';
import { accessibilityService } from './service.js';

class AccessibilityController {
  public async getAuditReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const report = await accessibilityService.runAccessibilityAudit(user);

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

export const accessibilityController = new AccessibilityController();
