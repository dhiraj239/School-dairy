/**
 * @file Frontend Deployment Service Client (Stage 25)
 * @module @school-diary/frontend/services/deploymentService
 */

export interface DeploymentChecklistItem {
  id: string;
  stageNumber: number;
  title: string;
  category: string;
  status: 'VERIFIED' | 'READY' | 'COMPLETED';
  signOffBy: string;
  verifiedAt: string;
}

export interface DeploymentReportData {
  summary: {
    appName: string;
    version: string;
    environment: string;
    deploymentStatus: 'SUCCESS' | 'READY_FOR_GO_LIVE' | 'IN_PROGRESS';
    productionUrl: string;
    readinessScore: number;
    goLiveTimestamp: string;
  };
  checklist: DeploymentChecklistItem[];
  generatedAt: string;
}

class DeploymentService {
  public async getDeploymentStatus(): Promise<DeploymentReportData | null> {
    try {
      const res = await fetch('/api/v1/deployment/status');
      const json = await res.json();
      if (json.success) {
        return json.data;
      }
      return null;
    } catch (e) {
      console.error('[DeploymentService] Failed to fetch deployment status', e);
      return null;
    }
  }
}

export const deploymentService = new DeploymentService();
