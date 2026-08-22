/**
 * @file Examination Summary Card Component
 * @module @school-diary/frontend/features/examinations/ExaminationCard
 * @description Card component displaying examination header details, schedule summary, status transitions, and role-based action triggers (PRD Section 34, 40, 85).
 */

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  BookOpen,
  Award,
  Download,
  Edit2,
  Trash2,
  Eye,
  CheckCircle,
  AlertTriangle,
  FileSpreadsheet,
  Layers,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import { Examination, ExaminationService, ExamStatus } from '../../services/examinationService.js';
import { ExaminationSchedule } from './ExaminationSchedule.js';

interface Props {
  examination: Examination;
  currentRole: 'ADMIN' | 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
  onEdit?: (exam: Examination) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, newStatus: ExamStatus) => void;
  onViewHallTicket?: (exam: Examination) => void;
  highlightSubjectId?: string;
}

export const ExaminationCard: React.FC<Props> = ({
  examination,
  currentRole,
  onEdit,
  onDelete,
  onStatusChange,
  onViewHallTicket,
  highlightSubjectId,
}) => {
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  const isAdmin = currentRole === 'ADMIN' || currentRole === 'SUPER_ADMIN' || currentRole === 'SCHOOL_ADMIN';
  const isTeacher = currentRole === 'TEACHER';
  const isStudent = currentRole === 'STUDENT';
  const isParent = currentRole === 'PARENT';

  const statusBadge = ExaminationService.getStatusBadge(examination.status);
  const examTypeLabel = ExaminationService.getExamTypeLabel(examination.examType);

  const startDateFormatted = new Date(examination.startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const endDateFormatted = new Date(examination.endDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleStatusSelect = async (newStatus: ExamStatus) => {
    setShowStatusDropdown(false);
    if (newStatus === examination.status) return;
    if (onStatusChange) {
      setIsChangingStatus(true);
      try {
        await onStatusChange(examination.id, newStatus);
      } finally {
        setIsChangingStatus(false);
      }
    }
  };

  const handleExportCSV = () => {
    ExaminationService.exportToCSV(examination);
  };

  return (
    <div className="bg-slate-900/80 rounded-2xl border border-slate-800 hover:border-slate-700/90 transition-all shadow-lg overflow-hidden flex flex-col">
      {/* Top Banner Header */}
      <div className="p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
              {examTypeLabel}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {examination.className}
            </span>
            {examination.sectionNames && examination.sectionNames.length > 0 && (
              <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-slate-800/60 text-slate-400 border border-slate-700/60">
                {examination.sectionNames.join(', ')}
              </span>
            )}
            <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${statusBadge.bg} ${statusBadge.color} ${statusBadge.border}`}>
              ● {statusBadge.label}
            </span>
            {!examination.isPublished && (
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                Draft (Unpublished)
              </span>
            )}
          </div>

          <h3 className="text-xl font-bold text-white tracking-tight">{examination.name}</h3>

          {examination.description && (
            <p className="text-xs text-slate-400 line-clamp-2 max-w-3xl">{examination.description}</p>
          )}
        </div>

        {/* Top Right Quick Stats */}
        <div className="flex items-center gap-4 bg-slate-950/60 px-4 py-2.5 rounded-xl border border-slate-800/80 shrink-0 self-start md:self-auto">
          <div className="text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Papers</span>
            <span className="text-base font-bold text-white flex items-center justify-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              {examination.schedule.length}
            </span>
          </div>

          <div className="w-px h-7 bg-slate-800" />

          <div className="text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Max Marks</span>
            <span className="text-base font-bold text-amber-400 flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              {examination.totalMaxMarks}
            </span>
          </div>

          <div className="w-px h-7 bg-slate-800" />

          <div className="text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Academic Session</span>
            <span className="text-xs font-mono font-bold text-slate-300">
              {examination.academicYearName}
            </span>
          </div>
        </div>
      </div>

      {/* Meta Bar */}
      <div className="px-5 py-3 bg-slate-950/40 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5 text-slate-300 font-medium">
            <Calendar className="w-4 h-4 text-blue-400" />
            {startDateFormatted} — {endDateFormatted}
          </span>
          <span className="hidden sm:inline text-slate-600">•</span>
          <span>Created by {examination.createdByName}</span>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsScheduleOpen(!isScheduleOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 font-medium transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isScheduleOpen ? 'Hide Timetable' : 'View Timetable'}</span>
            {isScheduleOpen ? <ChevronUp className="w-3.5 h-3.5 ml-0.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          {(isStudent || isParent || isAdmin) && onViewHallTicket && (
            <button
              onClick={() => onViewHallTicket(examination)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 font-medium transition-colors"
              title="Generate printable Hall Ticket"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Hall Ticket</span>
            </button>
          )}

          <button
            onClick={handleExportCSV}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Export Timetable as CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          {/* Admin Edit & Status Controls */}
          {isAdmin && (
            <>
              {/* Status Transition Button */}
              <div className="relative">
                <button
                  onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                  disabled={isChangingStatus}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium transition-colors"
                >
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Status</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {showStatusDropdown && (
                  <div className="absolute right-0 mt-1 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-20 py-1 text-xs">
                    {(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'RESULTS_PUBLISHED', 'CANCELLED'] as ExamStatus[]).map(
                      (st) => {
                        const badge = ExaminationService.getStatusBadge(st);
                        return (
                          <button
                            key={st}
                            onClick={() => handleStatusSelect(st)}
                            className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-700/80 transition-colors ${
                              examination.status === st ? 'text-blue-400 font-bold bg-slate-700/40' : 'text-slate-200'
                            }`}
                          >
                            <span className={badge.color}>{badge.label}</span>
                            {examination.status === st && <CheckCircle className="w-3.5 h-3.5" />}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </div>

              {onEdit && (
                <button
                  onClick={() => onEdit(examination)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  title="Edit Examination Details"
                >
                  <Edit2 className="w-4 h-4 text-blue-400" />
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => onDelete(examination.id)}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                  title="Delete Examination"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Collapsible Subject Schedule Section */}
      {isScheduleOpen && (
        <div className="p-5 border-t border-slate-800/80 bg-slate-950/50">
          <ExaminationSchedule
            examination={examination}
            showTeacherInvigilator={isAdmin || isTeacher}
            highlightSubjectId={highlightSubjectId}
          />
        </div>
      )}
    </div>
  );
};
