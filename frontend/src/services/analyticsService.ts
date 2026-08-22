/**
 * @file Analytics Service (Frontend API Client)
 * @module @school-diary/frontend/services/analyticsService
 */

export interface SystemMetricsData {
  activeUsers: {
    total: number;
    students: number;
    teachers: number;
    parents: number;
    admins: number;
  };
  engagement: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
  };
  assignments: {
    created: number;
    submitted: number;
    evaluated: number;
    completionRate: number;
  };
  attendance: {
    totalMarked: number;
    presentRate: number;
    absentRate: number;
  };
  messaging: {
    totalMessages: number;
    queriesResolved: number;
    avgResolutionTimeHours: number;
  };
  systemHealth: {
    uptimePercentage: number;
    apiErrorRatePercentage: number;
    notificationDeliveryRate: number;
  };
  activityTimeline: Array<{
    date: string;
    activeUsers: number;
    submissions: number;
    auditEvents: number;
  }>;
}

class AnalyticsService {
  public async getMetrics(): Promise<SystemMetricsData | null> {
    try {
      const res = await fetch('/api/v1/analytics');
      const json = await res.json();
      if (json.success) {
        return json.data;
      }
      return null;
    } catch (e) {
      console.error('[AnalyticsService] Failed to fetch metrics', e);
      return null;
    }
  }
}

export const analyticsService = new AnalyticsService();
