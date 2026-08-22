/**
 * @file Analytics Repository
 * @module @school-diary/backend/modules/analytics/repository
 */

import { SystemMetrics } from './types.js';

class AnalyticsRepository {
  public async getMetrics(): Promise<SystemMetrics> {
    return {
      activeUsers: {
        total: 1245,
        students: 950,
        teachers: 120,
        parents: 155,
        admins: 20,
      },
      engagement: {
        dailyActiveUsers: 840,
        weeklyActiveUsers: 1190,
        monthlyActiveUsers: 1240,
      },
      assignments: {
        created: 450,
        submitted: 412,
        evaluated: 398,
        completionRate: 91.5,
      },
      attendance: {
        totalMarked: 28450,
        presentRate: 94.2,
        absentRate: 5.8,
      },
      messaging: {
        totalMessages: 3820,
        queriesResolved: 142,
        avgResolutionTimeHours: 3.4,
      },
      systemHealth: {
        uptimePercentage: 99.98,
        apiErrorRatePercentage: 0.04,
        notificationDeliveryRate: 99.6,
      },
      activityTimeline: [
        { date: 'Mon', activeUsers: 780, submissions: 95, auditEvents: 140 },
        { date: 'Tue', activeUsers: 820, submissions: 110, auditEvents: 165 },
        { date: 'Wed', activeUsers: 850, submissions: 135, auditEvents: 190 },
        { date: 'Thu', activeUsers: 840, submissions: 125, auditEvents: 175 },
        { date: 'Fri', activeUsers: 890, submissions: 150, auditEvents: 210 },
        { date: 'Sat', activeUsers: 340, submissions: 45, auditEvents: 60 },
        { date: 'Sun', activeUsers: 290, submissions: 30, auditEvents: 40 },
      ],
    };
  }
}

export const analyticsRepository = new AnalyticsRepository();
