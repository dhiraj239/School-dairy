/**
 * @file Master Attendance Workbench
 * @module @school-diary/frontend/features/attendance/AttendanceWorkbench
 * @description Integrated control center bringing together Teacher Roll-Calls, Student/Parent views, Audit Trails, and the 12-Step Test Suite (PRD Sections 27, 45, 51, 68, 85, 88).
 */

import React, { useState } from 'react';
import { useAuth } from '../../store/authStore.js';
import { TeacherAttendanceView } from './TeacherAttendanceView.js';
import { StudentAttendanceView } from './StudentAttendanceView.js';
import { ParentAttendanceView } from './ParentAttendanceView.js';
import { AttendanceAuditLogsView } from './AttendanceAuditLogsView.js';
import { AttendanceTestSuiteView } from './AttendanceTestSuiteView.js';
import {
  Users,
  GraduationCap,
  Heart,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Layers,
  CalendarCheck,
  Activity,
} from 'lucide-react';

export const AttendanceWorkbench: React.FC = () => {
  const { user, login } = useAuth();
  const [activeTab, setActiveTab] = useState<'teacher' | 'student' | 'parent' | 'audit' | 'tests'>('teacher');
  const [switchingUser, setSwitchingUser] = useState<boolean>(false);

  // Quick Persona Switcher for effortless demoing of all 4 perspectives
  const handleSwitchPersona = async (email: string) => {
    setSwitchingUser(true);
    try {
      await login(email, 'password123');
    } catch (err) {
      console.warn('Persona switch failed:', err);
    } finally {
      setSwitchingUser(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Persona Switcher */}
      <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
              Stage 7: Attendance Management
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              PRD Rules 2 & 6 Verified
            </span>
          </div>
          <h1 className="text-xl font-black text-white tracking-tight mt-1">
            Attendance Operations & Audit Center
          </h1>
          <p className="text-xs text-slate-400">
            Multi-role attendance recording, bulk default present roll-calls, student consistency tracking, and immutable audit logs.
          </p>
        </div>

        {/* Quick Demo Persona Switcher */}
        <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 text-[11px] font-semibold px-2 flex items-center gap-1">
            <UserCheck className="w-3 h-3 text-blue-400" /> Switch Role:
          </span>

          <button
            type="button"
            disabled={switchingUser}
            onClick={() => {
              handleSwitchPersona('ananya.sen@oakridge.edu');
              setActiveTab('teacher');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              user?.email === 'ananya.sen@oakridge.edu'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            title="Class Teacher for Class 10 - Section A"
          >
            Teacher Ananya (10-A)
          </button>

          <button
            type="button"
            disabled={switchingUser}
            onClick={() => {
              handleSwitchPersona('vikram.mehta@oakridge.edu');
              setActiveTab('teacher');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              user?.email === 'vikram.mehta@oakridge.edu'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            title="Subject Teacher"
          >
            Teacher Vikram (10-B)
          </button>

          <button
            type="button"
            disabled={switchingUser}
            onClick={() => {
              handleSwitchPersona('aarav.kumar@student.oakridge.edu');
              setActiveTab('student');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              user?.email === 'aarav.kumar@student.oakridge.edu'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            title="Student Aarav Kumar (Class 10-A)"
          >
            Student Aarav
          </button>

          <button
            type="button"
            disabled={switchingUser}
            onClick={() => {
              handleSwitchPersona('suresh.kumar@parents.oakridge.edu');
              setActiveTab('parent');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              user?.email === 'suresh.kumar@parents.oakridge.edu'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            title="Parent Suresh Kumar"
          >
            Parent Suresh
          </button>

          <button
            type="button"
            disabled={switchingUser}
            onClick={() => {
              handleSwitchPersona('principal@oakridge.edu');
              setActiveTab('audit');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              user?.email === 'principal@oakridge.edu'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            title="School Admin Principal"
          >
            Admin Dr. Sharma
          </button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {/* Tab 1: Teacher Roll-Call */}
        <button
          type="button"
          onClick={() => setActiveTab('teacher')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'teacher'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <CalendarCheck className="w-4 h-4" /> Teacher Roll-Call Register
        </button>

        {/* Tab 2: Student Self Portal */}
        <button
          type="button"
          onClick={() => setActiveTab('student')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'student'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <GraduationCap className="w-4 h-4" /> Student Calendar & Stats
        </button>

        {/* Tab 3: Parent Guardian Portal */}
        <button
          type="button"
          onClick={() => setActiveTab('parent')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'parent'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20'
              : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Heart className="w-4 h-4" /> Parent Wards Oversight
        </button>

        {/* Tab 4: Audited Modifications Log (Rule 6) */}
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg shadow-amber-500/20'
              : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Audit Trail (Rule 6)
        </button>

        {/* Tab 5: Automated Test Harness (12 Tests) */}
        <button
          type="button"
          onClick={() => setActiveTab('tests')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'tests'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/20'
              : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Sparkles className="w-4 h-4" /> 12-Step Test Harness
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {!user ? (
          <div className="flex flex-col items-center justify-center p-12 bg-slate-900/30 rounded-2xl border border-slate-800 border-dashed text-center">
            <h2 className="text-xl font-bold text-white mb-2">Authentication Required</h2>
            <p className="text-slate-400 mb-6 text-sm max-w-md">
              Please select a demo persona from the quick switcher above to access the Attendance Workbench and view data for that role.
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'teacher' && <TeacherAttendanceView />}
            {activeTab === 'student' && <StudentAttendanceView />}
            {activeTab === 'parent' && <ParentAttendanceView />}
            {activeTab === 'audit' && <AttendanceAuditLogsView />}
            {activeTab === 'tests' && <AttendanceTestSuiteView />}
          </>
        )}
      </div>
    </div>
  );
};
