/**
 * @file Attendance Audit Trail Explorer
 * @module @school-diary/frontend/features/attendance/AttendanceAuditLogsView
 * @description Searchable audit log inspector verifying historical preservation and mandatory reasons for attendance changes (PRD Section 51, Rule 6).
 */

import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../services/attendanceService.js';
import { AttendanceAuditLog } from '../../types/attendance.js';
import { ShieldCheck, Search, Filter, History, Clock, ArrowRight, UserCheck } from 'lucide-react';

export const AttendanceAuditLogsView: React.FC = () => {
  const [logs, setLogs] = useState<AttendanceAuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const data = await attendanceService.getAuditLogs({ limit: 100 });
      setLogs(data);
    } catch (err) {
      console.warn('Failed to load attendance audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchSearch =
      log.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performedByName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchAction = actionFilter === 'ALL' || log.action === actionFilter;
    return matchSearch && matchAction;
  });

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-600/10 border border-amber-500/20 text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Attendance Audit Trail</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                PRD Rule 6 Enforced
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Immutable ledger of all roll-call modifications, prior states, mandatory verification reasons, and modifier signatures.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadAuditLogs}
          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors flex items-center gap-1.5 self-start md:self-auto"
        >
          <History className="w-3.5 h-3.5" /> Refresh Audit Trail
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by student, auditor name, or mandatory reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs text-slate-400">Action:</span>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="ALL">All Actions ({logs.length})</option>
            <option value="UPDATE">Modifications (UPDATE)</option>
            <option value="CREATE">Initial Entries (CREATE)</option>
            <option value="DELETE">Deletions (DELETE)</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading audit records...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No audit records match the selected search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800/80">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Student & Attendance Date</th>
                  <th className="py-3 px-4">Status Transition</th>
                  <th className="py-3 px-4">Mandatory Verification Reason</th>
                  <th className="py-3 px-4 text-right">Modified By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          log.action === 'UPDATE'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : log.action === 'CREATE'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{log.studentName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">Date: {log.date}</div>
                    </td>
                    <td className="py-3 px-4">
                      {log.previousStatus ? (
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <span className="text-rose-400 font-semibold">{log.previousStatus}</span>
                          <ArrowRight className="w-3 h-3 text-slate-500" />
                          <span className="text-emerald-400 font-semibold">{log.newStatus}</span>
                        </div>
                      ) : (
                        <span className="font-mono text-emerald-400 text-[11px]">{log.newStatus}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium max-w-sm">{log.reason}</div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="font-bold text-white">{log.performedByName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {log.performedByRole} • {log.ipAddress || '127.0.0.1'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
