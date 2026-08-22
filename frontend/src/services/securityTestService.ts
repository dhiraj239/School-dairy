/**
 * @file Security Test Service (Frontend API Client)
 * @module @school-diary/frontend/services/securityTestService
 */

export interface SecurityTestCaseItem {
  id: string;
  name: string;
  category: string;
  description: string;
  status: 'PASSED' | 'FAILED' | 'WARNING' | 'SKIPPED';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  details: string;
  remediated: boolean;
  executedAt: string;
}

export interface SecurityReportData {
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    warnings: number;
    securityScore: number;
  };
  testCases: SecurityTestCaseItem[];
  generatedAt: string;
}

class SecurityTestService {
  public async runSecurityTests(): Promise<SecurityReportData | null> {
    try {
      const res = await fetch('/api/v1/security-test/run');
      const json = await res.json();
      if (json.success) {
        return json.data;
      }
      return null;
    } catch (e) {
      console.error('[SecurityTestService] Failed to run tests', e);
      return null;
    }
  }
}

export const securityTestService = new SecurityTestService();
