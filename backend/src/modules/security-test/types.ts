/**
 * @file Security Test Types
 * @module @school-diary/backend/modules/security-test/types
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  category: 'AUTHENTICATION' | 'AUTHORIZATION' | 'SESSION' | 'INJECTION' | 'FILE_SECURITY' | 'API_SECURITY' | 'DATA_SECURITY' | 'PRIVACY';
  description: string;
  status: 'PASSED' | 'FAILED' | 'WARNING' | 'SKIPPED';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  details: string;
  remediated: boolean;
  executedAt: string;
}

export interface SecurityTestReport {
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    warnings: number;
    securityScore: number; // 0 - 100
  };
  testCases: SecurityTestCase[];
  generatedAt: string;
}
