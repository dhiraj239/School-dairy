/**
 * @file Frontend Monitoring Service Client (Stage 24)
 * @module @school-diary/frontend/services/monitoringService
 */

export interface BackupRecordItem {
  id: string;
  type: string;
  status: 'SUCCESS' | 'FAILED' | 'IN_PROGRESS';
  sizeBytes: number;
  checksum: string;
  storageLocation: string;
  retentionExpiresAt: string;
  createdAt: string;
}

export interface MonitoringReportData {
  summary: {
    systemHealth: 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
    uptimePercent: number;
    activeAlerts: number;
    lastBackupTime: string;
    backupStatus: 'VERIFIED' | 'PENDING' | 'FAILED';
  };
  backups: BackupRecordItem[];
  metrics: {
    cpuUsagePercent: number;
    memoryUsageMB: number;
    diskUsagePercent: number;
    avgApiLatencyMs: number;
    errorRatePercent: number;
  };
  generatedAt: string;
}

class MonitoringService {
  public async getMonitoringReport(): Promise<MonitoringReportData | null> {
    try {
      const res = await fetch('/api/v1/monitoring/dashboard');
      const json = await res.json();
      if (json.success) {
        return json.data;
      }
      return null;
    } catch (e) {
      console.error('[MonitoringService] Failed to fetch monitoring report', e);
      return null;
    }
  }
}

export const monitoringService = new MonitoringService();
