/**
 * @file Certificates Master Workbench (Stage 18)
 * @module @school-diary/frontend/features/certificates/CertificatesWorkbench
 * @description Master container and workbench orchestrating Admin Issuance, Student/Parent Vault, Public Verification, and Compliance Test Suite (PRD Section 36, 45, 51, 68, 85, 88).
 */

import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  UserCheck,
  FileCheck2,
  Lock,
  Layers,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import AdminCertificatesView from './AdminCertificatesView.js';
import StudentCertificatesView from './StudentCertificatesView.js';
import CertificateVerificationView from './CertificateVerificationView.js';
import CertificateTestRunner from './CertificateTestRunner.js';

interface CertificatesWorkbenchProps {
  currentRole?: string;
  currentUserId?: string;
  currentUserName?: string;
}

export default function CertificatesWorkbench({
  currentRole = 'SCHOOL_ADMIN',
  currentUserId = 'usr-admin-01',
  currentUserName = 'Dr. Rajesh Sharma',
}: CertificatesWorkbenchProps) {
  const { modeConfig, accentConfig } = useTheme();

  const [activeTab, setActiveTab] = useState<'admin' | 'student' | 'verify' | 'tests'>('admin');
  const [verifierTargetCode, setVerifierTargetCode] = useState<string>('');

  const handleNavigateToVerifier = (code: string) => {
    setVerifierTargetCode(code);
    setActiveTab('verify');
  };

  return (
    <div className="space-y-6">
      {/* Module Title & Navigation Tabs Header */}
      <div
        className={`p-5 sm:p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl ${accentConfig.activeNavClass} text-white shadow`}>
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Stage 18 · Academic Records
              </span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">
                PRD Section 36 & 85
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black mt-1 text-slate-100">
              Certificates & Official Credentials System
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Secure issuance, student/parent credential vault, public verification portal, and tamper-evident auditing.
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
            id="tab-btn-admin"
            onClick={() => setActiveTab('admin')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'admin'
                ? `${accentConfig.activeNavClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Admin Hub</span>
          </button>

          <button
            type="button"
            id="tab-btn-student"
            onClick={() => setActiveTab('student')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'student'
                ? `${accentConfig.activeNavClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Student / Parent Vault</span>
          </button>

          <button
            type="button"
            id="tab-btn-verify"
            onClick={() => {
              setVerifierTargetCode('');
              setActiveTab('verify');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'verify'
                ? `${accentConfig.activeNavClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Public Verifier</span>
          </button>

          <button
            type="button"
            id="tab-btn-tests"
            onClick={() => setActiveTab('tests')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'tests'
                ? `${accentConfig.activeNavClass} text-white shadow`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Compliance Tests</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'admin' && <AdminCertificatesView />}

      {activeTab === 'student' && (
        <StudentCertificatesView
          currentRole={currentRole}
          currentUserId={currentUserId}
          onNavigateToVerifier={handleNavigateToVerifier}
        />
      )}

      {activeTab === 'verify' && (
        <CertificateVerificationView initialCode={verifierTargetCode} />
      )}

      {activeTab === 'tests' && <CertificateTestRunner />}
    </div>
  );
}
