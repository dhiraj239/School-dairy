/**
 * @file Analytics Dashboard Component (Stage 20)
 * @module @school-diary/frontend/features/analytics/AnalyticsDashboard
 */

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  CheckSquare,
  Clock,
  ShieldCheck,
  Activity,
  RefreshCw,
  Download,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { analyticsService, SystemMetricsData } from '../../services/analyticsService.js';

export default function AnalyticsDashboard() {
  const { modeConfig, accentConfig } = useTheme();

  const [metrics, setMetrics] = useState<SystemMetricsData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMetrics = async () => {
    setLoading(true);
    const data = await analyticsService.getMetrics();
    setMetrics(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (loading || !metrics) {
    return (
      <div className="py-20 text-center text-slate-400 animate-pulse text-sm font-semibold">
        Loading institutional telemetry and analytics metrics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className={`p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${accentConfig.btnPrimaryClass} text-white shadow`}>
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">Institutional Analytics & System Telemetry</h2>
            <p className="text-xs text-slate-400">
              Real-time user engagement metrics, assignment completion rates, attendance summaries, and platform uptime.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchMetrics}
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
            onClick={() => alert('Exporting Analytics PDF Report...')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-white shadow transition ${accentConfig.btnPrimaryClass}`}
          >
            <Download className="w-4 h-4" />
            <span>Export Metrics Report</span>
          </button>
        </div>
      </div>

      {/* Top Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`p-5 rounded-2xl border shadow-sm ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Active Users</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 mt-2">{metrics.activeUsers.total.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {metrics.engagement.dailyActiveUsers} daily active users
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border shadow-sm ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Assignment Completion</span>
            <CheckSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 mt-2">{metrics.assignments.completionRate}%</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {metrics.assignments.submitted} of {metrics.assignments.created} submitted
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border shadow-sm ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Attendance Rate</span>
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 mt-2">{metrics.attendance.presentRate}%</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {metrics.attendance.totalMarked.toLocaleString()} total records marked
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border shadow-sm ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">System Uptime</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 mt-2">{metrics.systemHealth.uptimePercentage}%</div>
          <div className="text-[11px] text-emerald-400 mt-1">Error rate: {metrics.systemHealth.apiErrorRatePercentage}%</div>
        </div>
      </div>

      {/* Detailed Grid: User Breakdown & Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Role Distribution */}
        <div
          className={`p-5 rounded-2xl border shadow-sm space-y-4 ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h3 className="font-bold text-sm text-slate-100">User Role Distribution</h3>
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Students</span>
                <span className="font-bold text-slate-200">{metrics.activeUsers.students}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${(metrics.activeUsers.students / metrics.activeUsers.total) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Teachers</span>
                <span className="font-bold text-slate-200">{metrics.activeUsers.teachers}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full"
                  style={{ width: `${(metrics.activeUsers.teachers / metrics.activeUsers.total) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Parents</span>
                <span className="font-bold text-slate-200">{metrics.activeUsers.parents}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${(metrics.activeUsers.parents / metrics.activeUsers.total) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Administrators</span>
                <span className="font-bold text-slate-200">{metrics.activeUsers.admins}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-purple-500 h-full rounded-full"
                  style={{ width: `${(metrics.activeUsers.admins / metrics.activeUsers.total) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Activity Timeline Bars */}
        <div
          className={`lg:col-span-2 p-5 rounded-2xl border shadow-sm space-y-4 ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h3 className="font-bold text-sm text-slate-100">Weekly Engagement & Activity Timeline</h3>
          <div className="grid grid-cols-7 gap-3 pt-6 items-end h-48">
            {metrics.activityTimeline.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full max-w-[36px] bg-amber-500/80 hover:bg-amber-400 rounded-t-lg transition relative group" style={{ height: `${(item.activeUsers / 1000) * 100}%` }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-950 text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-10 border border-slate-700">
                    {item.activeUsers} Users
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">{item.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
