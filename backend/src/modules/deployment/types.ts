/**
 * @file Production Deployment & Go-Live Types (Stage 25)
 * @module @school-diary/backend/modules/deployment/types
 */

export interface DeploymentChecklistItem {
  id: string;
  stageNumber: number;
  title: string;
  category: 'INFRASTRUCTURE' | 'SECURITY' | 'DATABASE' | 'PERFORMANCE' | 'ACCESSIBILITY' | 'MONITORING' | 'GO_LIVE';
  status: 'VERIFIED' | 'READY' | 'COMPLETED';
  signOffBy: string;
  verifiedAt: string;
}

export interface DeploymentReport {
  summary: {
    appName: string;
    version: string;
    environment: string;
    deploymentStatus: 'SUCCESS' | 'READY_FOR_GO_LIVE' | 'IN_PROGRESS';
    productionUrl: string;
    readinessScore: number; // 100%
    goLiveTimestamp: string;
  };
  checklist: DeploymentChecklistItem[];
  generatedAt: string;
}
