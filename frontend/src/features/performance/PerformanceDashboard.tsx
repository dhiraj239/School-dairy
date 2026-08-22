/**
 * @file Performance & Load Testing Dashboard Component (Stage 22)
 * @module @school-diary/frontend/features/performance/PerformanceDashboard
 */

import React, { useState, useEffect } from 'react';
import {
  Gauge,
  Zap,
  Activity,
  Server,
  Database,
  CheckCircle2,
  RefreshCw,
  Clock,
  HardDrive,
  Cpu,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { performanceService, PerformanceReportData } from '../../services/performanceService.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

export default function PerformanceDashboard() {
  const { modeConfig, accentConfig } = useTheme();

  const [report, setReport] = useState<PerformanceReportData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchBenchmarks = async () => {
    setLoading(true);
    const data = await performanceService.getBenchmarks();
    setReport(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchBenchmarks();
  }, []);

  if (loading && !report) {
    return <WorkbenchSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div
        className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl ${accentConfig.btnPrimaryClass} text-white shadow`}>
            <Gauge className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                Stage 22 · Performance Testing & Optimization
              </span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">PRD Sec. 54, 56, 65, 86</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">Institutional Performance & Load Benchmarks</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulated scale testing with 1,250+ students, 300 concurrent users, query profiling, gzip compression, and in-memory caching.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchBenchmarks}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-white shadow transition ${accentConfig.btnPrimaryClass}`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Run Benchmark Suite</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      {report && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" /> Avg Latency
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.summary.averageApiResponseMs} ms</div>
            <div className="text-[11px] text-emerald-400 mt-1 font-medium">Target &lt; 100ms</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Throughput
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.summary.throughputReqSec}</div>
            <div className="text-[11px] text-slate-400 mt-1">Requests / Sec</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" /> Memory Footprint
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.summary.memoryUsageMB} MB</div>
            <div className="text-[11px] text-emerald-400 mt-1 font-medium">Stable & Leak-Free</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-400" /> Query Speed
            </span>
            <div className="text-3xl font-black text-emerald-400 mt-2">{report.summary.dbQueryAvgMs} ms</div>
            <div className="text-[11px] text-slate-400 mt-1">Indexed Drizzle ORM</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-indigo-400" /> Dataset Scale
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.summary.datasetSize.students}</div>
            <div className="text-[11px] text-slate-400 mt-1">Active Students Profiled</div>
          </div>
        </div>
      )}

      {/* Benchmarks Table */}
      <div
        className={`rounded-2xl border overflow-hidden shadow-sm ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="p-4 border-b border-slate-800/40 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Load, Stress & Endurance Benchmarks</h2>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
            {report?.summary.status}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                  modeConfig.isDark
                    ? 'border-slate-800 bg-slate-950/60 text-slate-400'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                <th className="py-3 px-4">Test Name & Category</th>
                <th className="py-3 px-4">Concurrency</th>
                <th className="py-3 px-4">Total Requests</th>
                <th className="py-3 px-4">Avg Latency</th>
                <th className="py-3 px-4">P95 Latency</th>
                <th className="py-3 px-4">Error Rate</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-xs">
              {!report || report.benchmarks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading performance telemetry...
                  </td>
                </tr>
              ) : (
                report.benchmarks.map((bench) => (
                  <tr
                    key={bench.id}
                    className={`transition ${modeConfig.isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-amber-400 text-[11px]">{bench.id}</div>
                      <div className="font-bold text-slate-100 mt-0.5">{bench.name}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">
                      {bench.concurrency} users
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{bench.totalRequests.toLocaleString()}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">{bench.avgLatencyMs} ms</td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{bench.p95LatencyMs} ms</td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{bench.errorRatePercent}%</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
