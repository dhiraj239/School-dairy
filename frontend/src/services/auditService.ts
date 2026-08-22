/**
 * @file Audit Service (Frontend API Client)
 * @module @school-diary/frontend/services/auditService
 */

export interface AuditLogItem {
  id: string;
  userId?: string;
  userName?: string;
  userRole?: string;
  action: string;
  module: string;
  description: string;
  targetResource?: string;
  targetId?: string;
  beforeValues?: any;
  afterValues?: any;
  ipAddress?: string;
  userAgent?: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING';
  timestamp: string;
}

class AuditService {
  public async getAuditLogs(params?: {
    userId?: string;
    action?: string;
    module?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ logs: AuditLogItem[]; total: number }> {
    try {
      const query = new URLSearchParams();
      if (params?.userId) query.append('userId', params.userId);
      if (params?.action) query.append('action', params.action);
      if (params?.module) query.append('module', params.module);
      if (params?.startDate) query.append('startDate', params.startDate);
      if (params?.endDate) query.append('endDate', params.endDate);
      if (params?.search) query.append('search', params.search);
      if (params?.page) query.append('page', params.page.toString());
      if (params?.limit) query.append('limit', params.limit.toString());

      const res = await fetch(`/api/v1/audit?${query.toString()}`);
      const json = await res.json();
      if (json.success) {
        return { logs: json.data || [], total: json.meta?.total || 0 };
      }
      return { logs: [], total: 0 };
    } catch (e) {
      console.error('[AuditService] Failed to fetch audit logs', e);
      return { logs: [], total: 0 };
    }
  }

  public async exportLogs(): Promise<void> {
    window.open('/api/v1/audit/export', '_blank');
  }
}

export const auditService = new AuditService();
