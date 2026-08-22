/**
 * @file Accessibility Service Client (Stage 23)
 * @module @school-diary/frontend/services/accessibilityService
 */

export interface AccessibilityAuditItem {
  id: string;
  category: string;
  title: string;
  description: string;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  wcagCriterion: string;
  details: string;
  remediated: boolean;
  executedAt: string;
}

export interface AccessibilityReportData {
  summary: {
    totalChecks: number;
    passed: number;
    warnings: number;
    failed: number;
    wcagCompliance: string;
  };
  audits: AccessibilityAuditItem[];
  generatedAt: string;
}

class AccessibilityService {
  public async getAuditReport(): Promise<AccessibilityReportData | null> {
    try {
      const res = await fetch('/api/v1/accessibility/audit');
      const json = await res.json();
      if (json.success) {
        return json.data;
      }
      return null;
    } catch (e) {
      console.error('[AccessibilityService] Failed to load audit report', e);
      return null;
    }
  }
}

export const accessibilityService = new AccessibilityService();
