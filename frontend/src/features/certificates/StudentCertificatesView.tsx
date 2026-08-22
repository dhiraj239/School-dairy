/**
 * @file Student & Parent Certificates Vault View
 * @module @school-diary/frontend/features/certificates/StudentCertificatesView
 * @description Student & Parent portal view for accessing, verifying, and printing official academic credentials (PRD Section 36, 45, 85, 88).
 */

import React, { useState, useEffect } from 'react';
import {
  Award,
  ShieldCheck,
  Download,
  Printer,
  Calendar,
  User,
  GraduationCap,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Users,
  Trophy,
} from 'lucide-react';
import { Certificate, certificateService } from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import CertificateCard from './CertificateCard.js';
import CertificatePrintPreviewModal from './CertificatePrintPreviewModal.js';

interface StudentCertificatesViewProps {
  currentRole?: string;
  currentUserId?: string;
  onNavigateToVerifier?: (code: string) => void;
}

export default function StudentCertificatesView({
  currentRole = 'STUDENT',
  currentUserId = 'usr-aarav-01',
  onNavigateToVerifier,
}: StudentCertificatesViewProps) {
  const { modeConfig, accentConfig } = useTheme();

  // Student Switcher (Especially helpful for parents or testing different students)
  const [selectedStudentId, setSelectedStudentId] = useState<string>('stu-aarav-01');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');

  // Preview Modal
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);

  const availableStudents = [
    { id: 'stu-aarav-01', name: 'Aarav Kumar', class: 'Class 10 - Section A', admission: 'ADM-2024-0101' },
    { id: 'stu-diya-02', name: 'Diya Sharma', class: 'Class 10 - Section A', admission: 'ADM-2024-0102' },
    { id: 'stu-kavya-03', name: 'Kavya Patel', class: 'Class 10 - Section B', admission: 'ADM-2024-0103' },
  ];

  // Auto-sync if persona is a student
  useEffect(() => {
    if (currentUserId === 'usr-diya-02') {
      setSelectedStudentId('stu-diya-02');
    } else if (currentUserId === 'usr-kavya-03') {
      setSelectedStudentId('stu-kavya-03');
    } else {
      setSelectedStudentId('stu-aarav-01');
    }
  }, [currentUserId]);

  const fetchStudentCertificates = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await certificateService.getStudentCertificates(selectedStudentId);
      setCertificates(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve certificates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentCertificates();
  }, [selectedStudentId]);

  if (loading && certificates.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const filteredCertificates = certificates.filter((c) => {
    if (selectedFilter === 'ACADEMIC') {
      return c.type === 'ACADEMIC_EXCELLENCE' || c.type === 'ACHIEVEMENT_CERTIFICATE';
    }
    if (selectedFilter === 'ATHLETIC') {
      return c.type === 'SPORTS_EXCELLENCE';
    }
    if (selectedFilter === 'OFFICIAL') {
      return (
        c.type === 'TRANSFER_CERTIFICATE' ||
        c.type === 'CHARACTER_CERTIFICATE' ||
        c.type === 'BONAFIDE_CERTIFICATE' ||
        c.type === 'LEAVING_CERTIFICATE'
      );
    }
    return true;
  });

  const activeStudent = availableStudents.find((s) => s.id === selectedStudentId) || availableStudents[0];

  return (
    <div className="space-y-6">
      {/* Student Profile & Credentials Banner */}
      <div
        className={`p-5 sm:p-6 rounded-2xl border relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-lg shadow-inner">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-100">{activeStudent.name}'s Academic Vault</h2>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Verified Records
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Admission No: <strong className="text-slate-300">{activeStudent.admission}</strong> · {activeStudent.class}
            </p>
          </div>
        </div>

        {/* Student / Ward Switcher for Parents & Testing */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
            <Users className="w-3.5 h-3.5" />
            <span>Student:</span>
          </span>
          <select
            id="select-student-vault-recipient"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className={`text-xs rounded-xl px-3 py-2 border focus:outline-none flex-1 md:w-56 ${
              modeConfig.isDark
                ? 'bg-slate-950 border-slate-700 text-slate-200'
                : 'bg-slate-50 border-slate-300 text-slate-800'
            }`}
          >
            {availableStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.admission})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={fetchStudentCertificates}
            className="p-2 rounded-xl border border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'ALL', label: `All Certificates (${certificates.length})` },
          { id: 'ACADEMIC', label: 'Academic & Merit' },
          { id: 'ATHLETIC', label: 'Athletic & Sports' },
          { id: 'OFFICIAL', label: 'Official Documents & Migration' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              selectedFilter === tab.id
                ? `${accentConfig.btnPrimaryClass} text-white border-transparent shadow`
                : modeConfig.isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Certificates Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
          <span>Retrieving verified credentials...</span>
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div
          className={`p-12 text-center rounded-2xl border ${
            modeConfig.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <Award className="w-12 h-12 mx-auto text-slate-500 mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Certificates Found in this Category</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Certificates issued by the school administration will appear automatically in this vault.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCertificates.map((cert) => (
            <CertificateCard
              key={cert.id}
              certificate={cert}
              isAdmin={false}
              onViewDetails={(c) => setPreviewCert(c)}
            />
          ))}
        </div>
      )}

      {/* Printable Preview Modal */}
      <CertificatePrintPreviewModal
        isOpen={Boolean(previewCert)}
        certificate={previewCert}
        onClose={() => setPreviewCert(null)}
        onNavigateToVerifier={onNavigateToVerifier}
      />
    </div>
  );
}
