/**
 * @file Production Deployment & Go-Live Dashboard (Stage 25)
 * @module @school-diary/frontend/features/deployment/DeploymentDashboard
 */

import React, { useState, useEffect } from 'react';
import {
  Rocket,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Award,
  RefreshCw,
  Server,
  Lock,
  Cpu,
  FileText,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { deploymentService, DeploymentReportData } from '../../services/deploymentService.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

export default function DeploymentDashboard() {
  const { modeConfig, accentConfig } = useTheme();

  const [report, setReport] = useState<DeploymentReportData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchDeployment = async () => {
    setLoading(true);
    const data = await deploymentService.getDeploymentStatus();
    setReport(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchDeployment();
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
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Stage 25 · Production Deployment & Go-Live
              </span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">PRD Section 86 & MVP Phase 7</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">Production Release & Go-Live Command Center</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Final sign-off, DNS SSL certification, automated migration verification, and 100% production readiness validation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchDeployment}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-white shadow transition ${accentConfig.btnPrimaryClass}`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Verify Go-Live</span>
          </button>
        </div>
      </div>

      {/* Summary Score Cards */}
      {report && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-400" /> Readiness Score
            </span>
            <div className="text-3xl font-black text-emerald-400 mt-2">{report.summary.readinessScore}%</div>
            <div className="text-[11px] text-slate-400 mt-1">All Stages Verified</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Release Version
            </span>
            <div className="text-xl font-black text-slate-100 mt-2 font-mono">{report.summary.version}</div>
            <div className="text-[11px] text-indigo-400 mt-1">General Availability (GA)</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-sky-400" /> Production URL
            </span>
            <div className="text-xs font-mono font-bold text-sky-400 mt-3 truncate max-w-xs" title={report.summary.productionUrl}>
              {report.summary.productionUrl}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Cloud Run / Vercel Ingress</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Status
            </span>
            <div className="text-2xl font-black text-emerald-400 mt-2">{report.summary.deploymentStatus}</div>
            <div className="text-[11px] text-slate-400 mt-1">Live & Operational</div>
          </div>
        </div>
      )}

      {/* Production Readiness Checklist Table */}
      <div
        className={`rounded-2xl border overflow-hidden shadow-sm ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="p-4 border-b border-slate-800/40 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Production Readiness & Go-Live Checklist (Section 86)</h2>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
            100% Stages Completed (1-25)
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
                <th className="py-3 px-4">ID & Stage</th>
                <th className="py-3 px-4">Checklist Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Sign-Off Authority</th>
                <th className="py-3 px-4">Verified Timestamp</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-xs">
              {!report || report.checklist.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading production checklist...
                  </td>
                </tr>
              ) : (
                report.checklist.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition ${modeConfig.isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                      {item.id} (S{item.stageNumber})
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-100">{item.title}</td>
                    <td className="py-3.5 px-4 font-mono uppercase text-[11px] text-indigo-400">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">{item.signOffBy}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                      {new Date(item.verifiedAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {item.status}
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
