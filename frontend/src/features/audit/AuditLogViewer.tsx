/**
 * @file Audit Log Viewer Component (Stage 20)
 * @module @school-diary/frontend/features/audit/AuditLogViewer
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  Download,
  RefreshCw,
  Calendar,
  User,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
  Clock,
  Layers,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { auditService, AuditLogItem } from '../../services/auditService.js';

export default function AuditLogViewer() {
  const { modeConfig, accentConfig } = useTheme();

  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await auditService.getAuditLogs({
        search: searchTerm,
        module: selectedModule || undefined,
        action: selectedAction || undefined,
        limit: 50,
      });
      setLogs(res.logs);
      setTotal(res.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [searchTerm, selectedModule, selectedAction]);

  const handleExport = () => {
    auditService.exportLogs();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> Success
          </span>
        );
      case 'FAILURE':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <XCircle className="w-3 h-3" /> Failure
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-3 h-3" /> Warning
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div
        className={`p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${accentConfig.btnPrimaryClass} text-white shadow`}>
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">Immutable Audit Logs & Compliance</h2>
            <p className="text-xs text-slate-400">
              High-risk actions, authentication attempts, user modifications, and tamper-resistant security trails.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchLogs}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
              modeConfig.isDark
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-white shadow transition ${accentConfig.btnPrimaryClass}`}
          >
            <Download className="w-4 h-4" />
            <span>Export Compliance Report</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div
        className={`p-4 rounded-2xl border flex flex-wrap items-center gap-3 ${
          modeConfig.isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search audit descriptions, users, resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
              modeConfig.isDark
                ? 'bg-slate-950 border-slate-800 text-slate-200'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          />
        </div>

        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
            modeConfig.isDark
              ? 'bg-slate-950 border-slate-800 text-slate-200'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="">All Modules</option>
          <option value="AUTH">Authentication</option>
          <option value="CERTIFICATES">Certificates</option>
          <option value="RESULTS">Results</option>
          <option value="RBAC">RBAC & Permissions</option>
          <option value="ATTENDANCE">Attendance</option>
          <option value="USERS">Users</option>
        </select>

        <select
          value={selectedAction}
          onChange={(e) => setSelectedAction(e.target.value)}
          className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
            modeConfig.isDark
              ? 'bg-slate-950 border-slate-800 text-slate-200'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="">All Actions</option>
          <option value="LOGIN">Login</option>
          <option value="LOGIN_FAILED">Login Failed</option>
          <option value="CERTIFICATE_ISSUE">Certificate Issue</option>
          <option value="RESULT_MODIFY">Result Modify</option>
          <option value="ROLE_CHANGE">Role Change</option>
          <option value="DATA_EXPORT">Data Export</option>
        </select>

        <div className="text-xs text-slate-400 font-medium ml-auto">
          Showing <span className="text-slate-200 font-bold">{logs.length}</span> of {total} records
        </div>
      </div>

      {/* Logs Table */}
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
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action / Module</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-xs">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No audit log records match the current filters.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className={`cursor-pointer transition ${
                      modeConfig.isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-200">{log.userName || 'System'}</div>
                      <div className="text-[10px] text-amber-400 font-mono">{log.userRole}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-xs text-indigo-400">{log.action}</span>
                      <div className="text-[10px] text-slate-400 uppercase">{log.module}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-300">{log.description}</td>
                    <td className="py-3 px-4">{getStatusBadge(log.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        className="p-1.5 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div
            className={`w-full max-w-2xl rounded-2xl border shadow-2xl p-6 space-y-5 ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between border-b pb-4 border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${accentConfig.btnPrimaryClass} text-white`}>
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Audit Log Record Details</h3>
                  <p className="text-xs text-slate-400 font-mono">ID: {selectedLog.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-white font-bold px-2.5 py-1 rounded-lg bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block mb-1">Timestamp</span>
                <span className="font-mono text-slate-200">{new Date(selectedLog.timestamp).toUTCString()}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block mb-1">Action & Module</span>
                <span className="font-mono text-indigo-400 font-bold">{selectedLog.action}</span> ({selectedLog.module})
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block mb-1">Actor</span>
                <span className="font-bold text-slate-200">{selectedLog.userName}</span> ({selectedLog.userRole})
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block mb-1">Network & Client</span>
                <span className="font-mono text-slate-300">IP: {selectedLog.ipAddress}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 text-xs space-y-1">
              <span className="text-slate-400 block font-semibold">Description</span>
              <p className="text-slate-200 leading-relaxed">{selectedLog.description}</p>
            </div>

            {(selectedLog.beforeValues || selectedLog.afterValues) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {selectedLog.beforeValues && (
                  <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-900/40">
                    <span className="text-rose-400 font-bold block mb-1">Before State</span>
                    <pre className="font-mono text-[11px] text-rose-200 overflow-x-auto">
                      {JSON.stringify(selectedLog.beforeValues, null, 2)}
                    </pre>
                  </div>
                )}
                {selectedLog.afterValues && (
                  <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-900/40">
                    <span className="text-emerald-400 font-bold block mb-1">After State</span>
                    <pre className="font-mono text-[11px] text-emerald-200 overflow-x-auto">
                      {JSON.stringify(selectedLog.afterValues, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold text-white shadow ${accentConfig.btnPrimaryClass}`}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
