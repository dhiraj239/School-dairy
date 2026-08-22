/**
 * @file Subject-Wise Examination Schedule Display Component
 * @module @school-diary/frontend/features/examinations/ExaminationSchedule
 * @description Renders the chronological paper timetable, syllabus topics, invigilator details, and allowed stationery for an examination (PRD Section 34, 40).
 */

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Award,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
} from 'lucide-react';
import { Examination, SubjectScheduleItem, ExaminationService } from '../../services/examinationService.js';

interface Props {
  examination: Examination;
  showTeacherInvigilator?: boolean;
  highlightSubjectId?: string;
}

export const ExaminationSchedule: React.FC<Props> = ({
  examination,
  showTeacherInvigilator = true,
  highlightSubjectId,
}) => {
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedSubjectId(expandedSubjectId === id ? null : id);
  };

  const sortedSchedule = [...examination.schedule].sort((a, b) => {
    const dateCmp = a.examDate.localeCompare(b.examDate);
    if (dateCmp !== 0) return dateCmp;
    return a.startTime.localeCompare(b.startTime);
  });

  const getPaperStatus = (examDate: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (examDate < today) {
      return { label: 'Concluded', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
    }
    if (examDate === today) {
      return { label: 'Today', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30 animate-pulse' };
    }
    return { label: 'Upcoming', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' };
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-400" />
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">
            Subject-Wise Examination Timetable ({sortedSchedule.length} Papers)
          </h4>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Total: {examination.totalMaxMarks} Marks · Pass Threshold: {examination.passingPercentage}%
        </span>
      </div>

      {sortedSchedule.length === 0 ? (
        <div className="p-8 text-center bg-slate-900/50 rounded-xl border border-slate-800 text-slate-400 text-sm">
          No subject papers scheduled for this examination yet.
        </div>
      ) : (
        <div className="space-y-3">
          {sortedSchedule.map((paper: SubjectScheduleItem, idx: number) => {
            const isExpanded = expandedSubjectId === paper.id;
            const status = getPaperStatus(paper.examDate);
            const isHighlighted = highlightSubjectId && highlightSubjectId === paper.subjectId;
            const dateObj = new Date(paper.examDate);
            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
            const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            return (
              <div
                key={paper.id || idx}
                className={`rounded-xl border transition-all ${
                  isHighlighted
                    ? 'bg-blue-950/40 border-blue-500/50 shadow-md shadow-blue-500/10'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  onClick={() => toggleExpand(paper.id)}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
                >
                  {/* Left Column: Date & Subject */}
                  <div className="flex items-start sm:items-center gap-3.5">
                    {/* Date Block */}
                    <div className="w-14 h-14 rounded-xl bg-slate-800/90 border border-slate-700/80 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-blue-400 uppercase leading-none">{dayName}</span>
                      <span className="text-base font-extrabold text-white leading-tight">
                        {dateObj.getDate()}
                      </span>
                      <span className="text-[9px] text-slate-400 leading-none">
                        {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="text-base font-bold text-white">{paper.subjectName}</h5>
                        <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {paper.subjectCode}
                        </span>
                        <span className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${status.color}`}>
                          {status.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-400 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {paper.startTime} - {paper.endTime} ({paper.durationMinutes} mins)
                        </span>

                        {paper.roomNumber && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {paper.roomNumber}
                          </span>
                        )}

                        {showTeacherInvigilator && paper.invigilatorTeacherName && (
                          <span className="flex items-center gap-1 text-slate-300">
                            <User className="w-3.5 h-3.5 text-indigo-400" />
                            Invigilator: {paper.invigilatorTeacherName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Marks & Toggle */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-16 sm:pl-0">
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <Award className="w-4 h-4 text-amber-400" />
                        <span className="text-sm font-bold text-white">{paper.maxMarks} Marks</span>
                      </div>
                      <p className="text-[11px] text-slate-400">Pass: {paper.passingMarks} Marks</p>
                    </div>

                    <button
                      type="button"
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                      aria-label="Expand paper syllabus"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Collapsible Syllabus & Allowed Materials Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 bg-slate-950/40 rounded-b-xl text-xs space-y-3">
                    {paper.syllabusDescription && (
                      <div>
                        <div className="flex items-center gap-1.5 text-slate-300 font-semibold mb-1">
                          <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                          <span>Syllabus & Key Topics:</span>
                        </div>
                        <p className="text-slate-300 bg-slate-900/80 p-3 rounded-lg border border-slate-800 leading-relaxed">
                          {paper.syllabusDescription}
                        </p>
                      </div>
                    )}

                    {paper.allowedMaterials && paper.allowedMaterials.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 text-slate-300 font-semibold mb-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Permitted Stationery & Materials:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {paper.allowedMaterials.map((item, mIdx) => (
                            <span
                              key={mIdx}
                              className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[11px] font-medium"
                            >
                              ✓ {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {paper.notes && (
                      <div className="flex items-start gap-1.5 text-amber-300/90 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{paper.notes}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* General Rules Footer Box */}
      {examination.generalRules && examination.generalRules.length > 0 && (
        <div className="mt-4 p-4 rounded-xl bg-slate-900/40 border border-slate-800/90">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>EXAMINATION CODE OF CONDUCT & CANDIDATE RULES</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
            {examination.generalRules.map((rule, rIdx) => (
              <li key={rIdx} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
