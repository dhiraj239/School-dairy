/**
 * @file Analytics Service
 * @module @school-diary/backend/modules/analytics/service
 */

import { analyticsRepository } from './repository.js';
import { SystemMetrics } from './types.js';

class AnalyticsService {
  public async getSystemMetrics(user: any): Promise<SystemMetrics> {
    if (!user || (user.role !== 'SCHOOL_ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN')) {
      throw Object.assign(new Error('Unauthorized access to analytics dashboard. Administrator privileges required.'), { statusCode: 403 });
    }
    return analyticsRepository.getMetrics();
  }
}

export const analyticsService = new AnalyticsService();
