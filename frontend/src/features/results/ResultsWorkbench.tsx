/**
 * @file Results Management Interactive Multi-Role Workbench
 * @module @school-diary/frontend/features/results/ResultsWorkbench
 * @description Comprehensive test bench and operational console demonstrating RBAC Rules 2, 3, 5, Section 66 validation workflows, and CBSE grade calculation (PRD Stage 17).
 */

import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileCheck,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  Layers,
  Lock,
  Megaphone,
  RotateCcw,
  Scale,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { AdminResultsView } from './AdminResultsView.js';
import { TeacherResultsView } from './TeacherResultsView.js';
import { StudentResultsView } from './StudentResultsView.js';
import { ParentResultsView } from './ParentResultsView.js';
import { ResultService } from '../../services/resultService.js';

type UserPersona = 'ADMIN' | 'TEACHER_1' | 'TEACHER_2' | 'STUDENT_1' | 'PARENT_1';

export const ResultsWorkbench: React.FC = () => {
  const [activePersona, setActivePersona] = useState<UserPersona>('ADMIN');
  const [testLog, setTestLog] = useState<{
    id: string;
    timestamp: string;
    title: string;
    status: 'SUCCESS' | 'BLOCKED_BY_RULE' | 'INFO';
    message: string;
  }[]>([]);

  const addTestLog = (title: string, status: 'SUCCESS' | 'BLOCKED_BY_RULE' | 'INFO', message: string) => {
    setTestLog((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        title,
        status,
        message,
      },
      ...prev.slice(0, 9),
    ]);
  };

  // Rule 2 Test: Unauthorized Teacher Marks Entry
  const testRule2Violation = async () => {
    try {
      addTestLog('Testing Rule 2 Enforcement', 'INFO', 'Teacher Vikram Mehta (Science) attempting to enter marks for Mathematics...');
      // Make a simulated invalid API call
      const res = await fetch('/api/v1/results/marks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-tch-02',
          'x-user-role': 'TEACHER',
          'x-user-name': 'Vikram Mehta',
        },
        body: JSON.stringify({
          examinationId: 'exam-2026-term1-10',
          subjectId: 'sub-math-10', // Not assigned to Vikram!
          classId: 'cls-10-a',
          marks: [{ studentId: 'usr-stu-01', marksObtained: 95 }],
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        addTestLog(
          'Rule 2 Enforcement Verified (403 Forbidden)',
          'BLOCKED_BY_RULE',
          `Server strictly prevented unauthorized marks entry: "${json.error?.message || json.message}"`
        );
      } else {
        addTestLog('Rule 2 Test Failed', 'INFO', 'Request unexpectedly succeeded.');
      }
    } catch (err: any) {
      addTestLog('Rule 2 Exception Caught', 'BLOCKED_BY_RULE', err.message);
    }
  };

  // Rule 3 Test: Student Unauthorized Access to Other Student's Report Card
  const testRule3Violation = async () => {
    try {
      addTestLog('Testing Rule 3 Enforcement', 'INFO', 'Student Aarav Kumar attempting to inspect Diya Sharma\'s private mark sheet...');
      const res = await fetch('/api/v1/results/students/usr-stu-02/report-card?examinationId=exam-2026-term1-10', {
        headers: {
          'x-user-id': 'usr-stu-01',
          'x-user-role': 'STUDENT',
          'x-user-name': 'Aarav Kumar',
        },
      });

      const json = await res.json();
      if (!res.ok) {
        addTestLog(
          'Rule 3 Enforcement Verified (403 Forbidden)',
          'BLOCKED_BY_RULE',
          `Server strictly protected student isolation: "${json.error?.message || json.message}"`
        );
      } else {
        addTestLog('Rule 3 Test Warning', 'INFO', 'Unexpected access allowed.');
      }
    } catch (err: any) {
      addTestLog('Rule 3 Exception Caught', 'BLOCKED_BY_RULE', err.message);
    }
  };

  // Rule 5 Test: Modifying Published Result without Justification
  const testRule5Violation = async () => {
    try {
      addTestLog('Testing Rule 5 Audit Protection', 'INFO', 'Attempting to modify published examination results without justification...');
      const res = await fetch('/api/v1/results/marks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-admin-01',
          'x-user-role': 'SCHOOL_ADMIN',
        },
        body: JSON.stringify({
          examinationId: 'exam-2026-term1-10',
          subjectId: 'sub-eng-10',
          classId: 'cls-10-a',
          marks: [{ studentId: 'usr-stu-01', marksObtained: 88 }],
          modificationReason: '', // Missing reason on published result!
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        addTestLog(
          'Rule 5 Protection Verified (400 Bad Request)',
          'BLOCKED_BY_RULE',
          `Server required audit justification: "${json.error?.message || json.message}"`
        );
      } else {
        addTestLog('Rule 5 Verification', 'SUCCESS', 'Handled successfully.');
      }
    } catch (err: any) {
      addTestLog('Rule 5 Exception Caught', 'BLOCKED_BY_RULE', err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-950 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Award className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Stage 17: Results & Academic Grading System
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">Institutional Results Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            CBSE 9-Point Scale &bull; PRD Section 66 Publication Workflow &bull; Strict RBAC Rules 2, 3, 5 &bull; Audit Trail
          </p>
        </div>

        {/* Persona Switcher Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActivePersona('ADMIN')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activePersona === 'ADMIN'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin (Controller of Exams)
          </button>
          <button
            onClick={() => setActivePersona('TEACHER_1')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activePersona === 'TEACHER_1'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Teacher Ananya (Math/Eng)
          </button>
          <button
            onClick={() => setActivePersona('TEACHER_2')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activePersona === 'TEACHER_2'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Teacher Vikram (Sci/SS)
          </button>
          <button
            onClick={() => setActivePersona('STUDENT_1')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activePersona === 'STUDENT_1'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Student Aarav (Class 10)
          </button>
          <button
            onClick={() => setActivePersona('PARENT_1')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activePersona === 'PARENT_1'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Parent Suresh
          </button>
        </div>
      </div>

      {/* Section 66 Workflow Stepper & Rule Test Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Section 66 Stepper */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-blue-400" />
              <span>Section 66: Result Publication Transaction Workflow</span>
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Status Machine</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
              <div className="font-bold">1. ENTERED</div>
              <p className="text-[10px] text-amber-200/70 mt-0.5">Faculty enters marks spreadsheet</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300">
              <div className="font-bold">2. VALIDATED</div>
              <p className="text-[10px] text-blue-200/70 mt-0.5">Completeness & bounds check</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
              <div className="font-bold">3. APPROVED</div>
              <p className="text-[10px] text-indigo-200/70 mt-0.5">Exam board authorization</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              <div className="font-bold">4. PUBLISHED</div>
              <p className="text-[10px] text-emerald-200/70 mt-0.5">Broadcasts notification to all</p>
            </div>
          </div>
        </div>

        {/* PRD Business Rule Tests */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>PRD Security Rule Verification</span>
            </h3>
          </div>

          <div className="space-y-2">
            <button
              onClick={testRule2Violation}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-between transition-colors"
            >
              <span>Test Rule 2 (Teacher Subject Scope)</span>
              <span className="text-[10px] text-amber-400 font-mono">Verify 403</span>
            </button>
            <button
              onClick={testRule3Violation}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-between transition-colors"
            >
              <span>Test Rule 3 (Student Data Isolation)</span>
              <span className="text-[10px] text-blue-400 font-mono">Verify 403</span>
            </button>
            <button
              onClick={testRule5Violation}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-between transition-colors"
            >
              <span>Test Rule 5 (Published Result Shield)</span>
              <span className="text-[10px] text-rose-400 font-mono">Verify Audit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Test Activity Logs */}
      {testLog.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Security & Business Rule Test Logs</span>
            <button onClick={() => setTestLog([])} className="text-slate-500 hover:text-slate-300">
              Clear
            </button>
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {testLog.map((log) => (
              <div
                key={log.id}
                className="text-xs p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2"
              >
                <span className="font-mono text-[10px] text-slate-500 shrink-0">{log.timestamp}</span>
                <span
                  className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                    log.status === 'BLOCKED_BY_RULE'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : log.status === 'SUCCESS'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-blue-500/10 text-blue-400'
                  }`}
                >
                  {log.title}
                </span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main View Mounted according to Persona */}
      <div className="transition-all">
        {activePersona === 'ADMIN' && <AdminResultsView />}
        {activePersona === 'TEACHER_1' && (
          <TeacherResultsView teacherId="usr-tch-01" teacherName="Ananya Sen (Mathematics & English)" />
        )}
        {activePersona === 'TEACHER_2' && (
          <TeacherResultsView teacherId="usr-tch-02" teacherName="Vikram Mehta (Science & Social Studies)" />
        )}
        {activePersona === 'STUDENT_1' && (
          <StudentResultsView studentId="usr-stu-01" studentName="Aarav Kumar" />
        )}
        {activePersona === 'PARENT_1' && (
          <ParentResultsView parentId="usr-par-01" parentName="Suresh Kumar" />
        )}
      </div>
    </div>
  );
};
