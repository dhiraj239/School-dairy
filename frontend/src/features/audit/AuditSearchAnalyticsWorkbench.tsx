/**
 * @file Audit Logs, Search & Analytics Workbench (Stage 20)
 * @module @school-diary/frontend/features/audit/AuditSearchAnalyticsWorkbench
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  BarChart3,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import AuditLogViewer from './AuditLogViewer.js';
import UnifiedSearch from '../search/UnifiedSearch.js';
import AnalyticsDashboard from '../analytics/AnalyticsDashboard.js';

interface WorkbenchProps {
  initialTab?: 'audit' | 'search' | 'analytics';
}

export default function AuditSearchAnalyticsWorkbench({ initialTab = 'analytics' }: WorkbenchProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [activeTab, setActiveTab] = useState<'audit' | 'search' | 'analytics'>(initialTab);

  return (
    <div className="space-y-6">
      {/* Top Banner & Tab Navigation */}
      <div
        className={`p-5 sm:p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl ${accentConfig.btnPrimaryClass} text-white shadow`}>
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Stage 20 · Administration & Compliance
              </span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">
                PRD Section 39, 51, 68
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black mt-1 text-slate-100">
              Audit Logs, Search & Institutional Analytics
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive security audit trails, authorization-aware unified search, and real-time telemetry metrics.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div
          className={`flex items-center p-1 rounded-xl border ${
            modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-100 border-slate-300'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'analytics'
                ? `${accentConfig.btnPrimaryClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'audit'
                ? `${accentConfig.btnPrimaryClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Audit Trail</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'search'
                ? `${accentConfig.btnPrimaryClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Unified Search</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'analytics' && <AnalyticsDashboard />}
      {activeTab === 'audit' && <AuditLogViewer />}
      {activeTab === 'search' && <UnifiedSearch />}
    </div>
  );
}
