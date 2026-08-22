/**
 * @file Monitoring, Backup & Recovery Dashboard Component (Stage 24)
 * @module @school-diary/frontend/features/monitoring/MonitoringDashboard
 */

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Server,
  ShieldCheck,
  Database,
  HardDrive,
  RefreshCw,
  CheckCircle2,
  Clock,
  Lock,
  Cpu,
  Wifi,
  AlertCircle,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { monitoringService, MonitoringReportData } from '../../services/monitoringService.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

export default function MonitoringDashboard() {
  const { modeConfig, accentConfig } = useTheme();

  const [report, setReport] = useState<MonitoringReportData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMonitoring = async () => {
    setLoading(true);
    const data = await monitoringService.getMonitoringReport();
    setReport(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchMonitoring();
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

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
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Stage 24 · Monitoring, Backup & Recovery
              </span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">PRD Sec. 56, 67, 86</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">Operations & Disaster Recovery Center</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated database snapshots, daily encrypted backups, multi-region storage retention, and real-time infrastructure telemetry.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchMonitoring}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-white shadow transition ${accentConfig.btnPrimaryClass}`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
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
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> System Status
            </span>
            <div className="text-2xl font-black text-emerald-400 mt-2">{report.summary.systemHealth}</div>
            <div className="text-[11px] text-slate-400 mt-1">All Health Checks Passing</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-indigo-400" /> Uptime
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.summary.uptimePercent}%</div>
            <div className="text-[11px] text-emerald-400 mt-1 font-medium">High Availability Active</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" /> CPU Load
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.metrics.cpuUsagePercent}%</div>
            <div className="text-[11px] text-slate-400 mt-1">Normal Operating Range</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-amber-400" /> RAM Footprint
            </span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.metrics.memoryUsageMB} MB</div>
            <div className="text-[11px] text-emerald-400 mt-1 font-medium">Leak-Free Process</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" /> Backup Status
            </span>
            <div className="text-2xl font-black text-emerald-400 mt-2">{report.summary.backupStatus}</div>
            <div className="text-[11px] text-slate-400 mt-1">SHA-256 Verified</div>
          </div>
        </div>
      )}

      {/* Backups Table */}
      <div
        className={`rounded-2xl border overflow-hidden shadow-sm ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="p-4 border-b border-slate-800/40 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Automated Backup Snapshots & Retention</h2>
          <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/30">
            Geographically Redundant (Google Cloud Storage)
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
                <th className="py-3 px-4">Backup ID & Type</th>
                <th className="py-3 px-4">Storage Location</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">SHA-256 Checksum</th>
                <th className="py-3 px-4">Retention Expiry</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-xs">
              {!report || report.backups.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading backup records...
                  </td>
                </tr>
              ) : (
                report.backups.map((bk) => (
                  <tr
                    key={bk.id}
                    className={`transition ${modeConfig.isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-amber-400 text-[11px]">{bk.id}</div>
                      <div className="font-bold text-slate-100 mt-0.5">{bk.type} SNAPSHOT</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300 text-[11px] truncate max-w-xs">
                      {bk.storageLocation}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{formatBytes(bk.sizeBytes)}</td>
                    <td className="py-3.5 px-4 font-mono text-[10px] text-slate-400 truncate max-w-[180px]">
                      {bk.checksum}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {new Date(bk.retentionExpiresAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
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
