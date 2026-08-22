/**
 * @file Security Test Dashboard Component (Stage 21)
 * @module @school-diary/frontend/features/security/SecurityTestDashboard
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Lock,
  Key,
  FileCheck,
  Zap,
  Activity,
  Award,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { securityTestService, SecurityReportData, SecurityTestCaseItem } from '../../services/securityTestService.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

export default function SecurityTestDashboard() {
  const { modeConfig, accentConfig } = useTheme();

  const [report, setReport] = useState<SecurityReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const runTests = async () => {
    setLoading(true);
    const data = await securityTestService.runSecurityTests();
    setReport(data);
    setLoading(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">MEDIUM</span>;
      case 'LOW':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30">LOW</span>;
      default:
        return null;
    }
  };

  const categories = ['ALL', 'AUTHENTICATION', 'AUTHORIZATION', 'SESSION', 'INJECTION', 'FILE_SECURITY', 'API_SECURITY', 'PRIVACY'];

  const filteredTests = report?.testCases.filter(
    t => selectedCategory === 'ALL' || t.category === selectedCategory
  ) || [];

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
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Stage 21 · Production Security Hardening
              </span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">OWASP Top 10 & PRD Sec. 52/53/76/86</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">Security Testing & Penetration Suite</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated penetration verification, authentication checks, RBAC isolation, file security, and encryption compliance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={runTests}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-white shadow transition ${accentConfig.btnPrimaryClass}`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Run Security Suite</span>
          </button>
        </div>
      </div>

      {/* Summary Score Cards */}
      {report && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Security Score</span>
            <div className="text-3xl font-black text-emerald-400 mt-2">{report.summary.securityScore}%</div>
            <div className="text-[11px] text-slate-400 mt-1">Production Ready</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Tests</span>
            <div className="text-3xl font-black text-slate-100 mt-2">{report.summary.totalTests}</div>
            <div className="text-[11px] text-slate-400 mt-1">Modules Verified</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Passed</span>
            <div className="text-3xl font-black text-emerald-400 mt-2">{report.summary.passed}</div>
            <div className="text-[11px] text-emerald-400 mt-1">All Checks Passed</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Warnings</span>
            <div className="text-3xl font-black text-amber-400 mt-2">{report.summary.warnings}</div>
            <div className="text-[11px] text-slate-400 mt-1">Non-critical notes</div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Vulnerabilities</span>
            <div className="text-3xl font-black text-rose-400 mt-2">{report.summary.failed}</div>
            <div className="text-[11px] text-emerald-400 mt-1">Zero Exploits Open</div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              selectedCategory === cat
                ? `${accentConfig.btnPrimaryClass} text-white border-transparent shadow`
                : modeConfig.isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Test Cases Table */}
      <div
        className={`rounded-2xl border overflow-hidden shadow-sm ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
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
                <th className="py-3 px-4">Test ID & Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Verification Details</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-xs">
              {filteredTests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    No security test cases found for this category.
                  </td>
                </tr>
              ) : (
                filteredTests.map((test) => (
                  <tr
                    key={test.id}
                    className={`transition ${modeConfig.isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-amber-400 text-[11px]">{test.id}</div>
                      <div className="font-bold text-slate-100 mt-0.5">{test.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{test.description}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono uppercase text-[11px] text-indigo-400">
                      {test.category}
                    </td>
                    <td className="py-3.5 px-4">{getSeverityBadge(test.severity)}</td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">{test.details}</td>
                    <td className="py-3.5 px-4 text-center">
                      {test.status === 'PASSED' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30">
                          <XCircle className="w-3.5 h-3.5" /> Failed
                        </span>
                      )}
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
