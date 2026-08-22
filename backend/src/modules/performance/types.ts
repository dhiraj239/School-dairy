/**
 * @file Performance Test & Benchmarking Module Types (Stage 22)
 * @module @school-diary/backend/modules/performance/types
 */

export interface BenchmarkResult {
  id: string;
  name: string;
  category: 'LOAD_TEST' | 'STRESS_TEST' | 'ENDURANCE_TEST' | 'DATABASE_BENCHMARK' | 'API_LATENCY';
  concurrency: number;
  totalRequests: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errorRatePercent: number;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  executedAt: string;
}

export interface PerformanceReport {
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
  benchmarks: BenchmarkResult[];
  generatedAt: string;
}
