/**
 * @file Frontend Performance Service (Stage 22)
 * @module @school-diary/frontend/services/performanceService
 */

export interface BenchmarkItem {
  id: string;
  name: string;
  category: string;
  concurrency: number;
  totalRequests: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errorRatePercent: number;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  executedAt: string;
}

export interface PerformanceReportData {
  summary: {
    datasetSize: {
      students: number;
      teachers: number;
      classes: number;
      records: number;
    };
    averageApiResponseMs: number;
    throughputReqSec: number;
    memoryUsageMB: number;
    dbQueryAvgMs: number;
    status: string;
  };
  benchmarks: BenchmarkItem[];
  generatedAt: string;
}

class PerformanceService {
  public async getBenchmarks(): Promise<PerformanceReportData | null> {
    try {
      const res = await fetch('/api/v1/performance/benchmarks');
      const json = await res.json();
      if (json.success) {
        return json.data;
      }
      return null;
    } catch (e) {
      console.error('[PerformanceService] Failed to load benchmarks', e);
      return null;
    }
  }
}

export const performanceService = new PerformanceService();
