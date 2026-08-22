/**
 * @file Analytics Module Types
 * @module @school-diary/backend/modules/analytics/types
 */

export interface SystemMetrics {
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
