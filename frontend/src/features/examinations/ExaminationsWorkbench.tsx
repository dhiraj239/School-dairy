/**
 * @file Examinations Multi-Role Interactive Workbench
 * @module @school-diary/frontend/features/examinations/ExaminationsWorkbench
 * @description Master multi-role testing workbench for Stage 16 Examinations Management System (PRD Sections 34, 39, 40, 45, 51, 66, 68, 85, 88).
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Shield,
  UserCheck,
  GraduationCap,
  Users,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AdminExaminationsView } from './AdminExaminationsView.js';
import { TeacherExaminationsView } from './TeacherExaminationsView.js';
import { StudentExaminationsView } from './StudentExaminationsView.js';
import { ParentExaminationsView } from './ParentExaminationsView.js';

type UserRoleTab = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export const ExaminationsWorkbench: React.FC = () => {
  const [activeRole, setActiveRole] = useState<UserRoleTab>('ADMIN');

  return (
    <div className="space-y-6">
      {/* Top Banner / Role Switcher Strip */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Stage 16: Examinations Management System (PRD Section 34 & MVP Phase 5)</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Academic Examinations & Assessment Workbench
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Switch between user roles to verify RBAC policies (Rule 2 for Teachers, Rule 3 for Students, Multi-Ward for Parents) and scheduling workflows.
          </p>
        </div>

        {/* Role Switcher Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0 self-start md:self-auto overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveRole('ADMIN')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeRole === 'ADMIN'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>

          <button
            onClick={() => setActiveRole('TEACHER')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeRole === 'TEACHER'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Teacher (Rule 2)</span>
          </button>

          <button
            onClick={() => setActiveRole('STUDENT')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeRole === 'STUDENT'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student (Rule 3)</span>
          </button>

          <button
            onClick={() => setActiveRole('PARENT')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeRole === 'PARENT'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Parent</span>
          </button>
        </div>
      </div>

      {/* Dynamic Role View */}
      {activeRole === 'ADMIN' && <AdminExaminationsView />}
      {activeRole === 'TEACHER' && <TeacherExaminationsView />}
      {activeRole === 'STUDENT' && <StudentExaminationsView />}
      {activeRole === 'PARENT' && <ParentExaminationsView />}
    </div>
  );
};
