/**
 * @file Production Deployment & Go-Live Controller (Stage 25)
 * @module @school-diary/backend/modules/deployment/controller
 */

import { Request, Response, NextFunction } from 'express';
import { deploymentService } from './service.js';

class DeploymentController {
  public async getDeploymentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const report = await deploymentService.getDeploymentReport(user);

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

export const deploymentController = new DeploymentController();
