/**
 * @file Monitoring, Backup & Recovery Types (Stage 24)
 * @module @school-diary/backend/modules/monitoring/types
 */

export interface BackupJobRecord {
  id: string;
  type: 'DATABASE' | 'FILE_STORAGE' | 'CONFIGURATION';
  status: 'SUCCESS' | 'FAILED' | 'IN_PROGRESS';
  sizeBytes: number;
  checksum: string;
  storageLocation: string;
  retentionExpiresAt: string;
  createdAt: string;
}

export interface MonitoringReport {
  summary: {
    systemHealth: 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
    uptimePercent: number;
    activeAlerts: number;
    lastBackupTime: string;
    backupStatus: 'VERIFIED' | 'PENDING' | 'FAILED';
  };
  backups: BackupJobRecord[];
  metrics: {
    cpuUsagePercent: number;
    memoryUsageMB: number;
    diskUsagePercent: number;
    avgApiLatencyMs: number;
    errorRatePercent: number;
  };
  generatedAt: string;
}
