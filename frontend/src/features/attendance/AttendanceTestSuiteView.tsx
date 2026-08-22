/**
 * @file Stage 7 Automated Test Suite Runner Component
 * @module @school-diary/frontend/features/attendance/AttendanceTestSuiteView
 * @description UI Test harness executing and displaying live verification of PRD Sections 27, 45, 51, 68, 85, and Rules 2 & 6.
 */

import React, { useState } from 'react';
import { attendanceService } from '../../services/attendanceService.js';
import { AttendanceTestSuiteResponse, AttendanceTestStepResult } from '../../types/attendance.js';
import {
  Play,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronRight,
  Info,
} from 'lucide-react';

export const AttendanceTestSuiteView: React.FC = () => {
  const [running, setRunning] = useState<boolean>(false);
  const [results, setResults] = useState<AttendanceTestSuiteResponse | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const handleRunSuite = async () => {
    setRunning(true);
    try {
      const data = await attendanceService.runTestSuite();
      setResults(data);
    } catch (err: any) {
      alert(err?.response?.data?.error?.message || 'Failed to execute test suite.');
    } finally {
      setRunning(false);
    }
  };

  const getCategoryBadge = (category: AttendanceTestStepResult['category']) => {
    switch (category) {
      case 'AUTHORIZATION':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'AUDIT_TRAIL':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'DUPLICATE_PREVENTION':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'VALIDATION':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'ANALYTICS':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header / Trigger Banner */}
      <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Stage 7 Verification Test Suite</h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                12 Automated Assertions
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive test harness covering Teacher Section Access (Rule 2), Audited Modifications (Rule 6), Duplicate Prevention (PRD 45), and Student/Parent Visibility.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={handleRunSuite}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2 self-start md:self-auto disabled:opacity-50"
        >
          {running ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Executing Suite...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Run All 12 Stage 7 Tests</span>
            </>
          )}
        </button>
      </div>

      {/* Test Results Dashboard */}
      {results && (
        <div className="space-y-6 animate-in fade-in">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <span className="text-xs text-slate-400 font-medium">Total Assertions</span>
              <div className="text-2xl font-black text-white mt-1">{results.totalSteps}</div>
              <span className="text-[10px] text-slate-500 font-mono">100% COVERAGE</span>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <span className="text-xs text-slate-400 font-medium">Passed Tests</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">{results.passedSteps}</div>
              <span className="text-[10px] text-emerald-500/80 font-mono">VERIFIED</span>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <span className="text-xs text-slate-400 font-medium">Failed Tests</span>
              <div className="text-2xl font-black text-rose-400 mt-1">{results.failedSteps}</div>
              <span className="text-[10px] text-slate-500 font-mono">ZERO TOLERANCE</span>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <span className="text-xs text-slate-400 font-medium">Execution Duration</span>
              <div className="text-2xl font-black text-yellow-400 mt-1">{results.durationMs}ms</div>
              <span className="text-[10px] text-yellow-500/80 font-mono">HIGH PERFORMANCE</span>
            </div>
          </div>

          {/* Test Steps Accordion List */}
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden divide-y divide-slate-800/80">
            <div className="p-4 bg-slate-950/80 flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Test Case & Specification</span>
              <span>Result & Category</span>
            </div>

            {results.steps.map((step) => {
              const isExpanded = expandedStep === step.stepNumber;
              return (
                <div key={step.stepNumber} className="hover:bg-slate-800/30 transition-colors">
                  <div
                    onClick={() => setExpandedStep(isExpanded ? null : step.stepNumber)}
                    className="p-4 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      {step.status === 'PASSED' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                      )}
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>Test #{step.stepNumber}: {step.name}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{step.details}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadge(step.category)}`}>
                        {step.category}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{step.executionTimeMs}ms</span>
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  {/* Expanded Step Metadata */}
                  {isExpanded && step.metadata && (
                    <div className="px-6 pb-4 pt-1 bg-slate-950/60 border-t border-slate-800/60 text-xs">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2">
                        Execution Output & Audit Signatures:
                      </div>
                      <pre className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto">
                        {JSON.stringify(step.metadata, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
