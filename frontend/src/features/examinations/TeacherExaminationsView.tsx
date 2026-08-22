/**
 * @file Teacher Examinations View (Enforcing PRD Section 88: Rule 2)
 * @module @school-diary/frontend/features/examinations/TeacherExaminationsView
 * @description Teacher portal for reviewing assigned class examinations, invigilation duties, syllabus coverage, and paper timetables.
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  User,
  ShieldCheck,
  Search,
  Award,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import {
  Examination,
  ExaminationService,
  ExaminationFilterQuery,
} from '../../services/examinationService.js';
import { ExaminationCard } from './ExaminationCard.js';
import { HallTicketModal } from './HallTicketModal.js';

export const TeacherExaminationsView: React.FC = () => {
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [hallTicketExam, setHallTicketExam] = useState<Examination | null>(null);

  // Mock logged-in teacher context (Ananya Sen - English / Science / Class 10 & 9)
  const teacherContext = {
    name: 'Ananya Sen',
    department: 'Science & Secondary Education',
    assignedSubjects: [
      { id: 'sbj-oak-10-sci', name: 'Science & Lab (Class 10)' },
      { id: 'sbj-oak-10-eng', name: 'English Language (Class 10)' },
      { id: 'sbj-oak-09-math', name: 'Mathematics (Class 9)' },
    ],
  };

  const fetchTeacherExaminations = async () => {
    setLoading(true);
    setError(null);
    try {
      const query: ExaminationFilterQuery = {
        search: search || undefined,
        subjectId: selectedSubject !== 'ALL' ? selectedSubject : undefined,
      };
      const res = await ExaminationService.getExaminations(query);
      setExaminations(res.examinations);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve assigned examinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherExaminations();
  }, [selectedSubject]);

  // Compute all invigilation duties for the teacher
  const invigilationDuties = examinations.flatMap((exam) =>
    exam.schedule
      .filter((p) => (p.invigilatorTeacherName || '').toLowerCase().includes('ananya') || (p.invigilatorTeacherName || '').toLowerCase().includes('sen'))
      .map((p) => ({
        examName: exam.name,
        className: exam.className,
        paper: p,
      }))
  );

  return (
    <div className="space-y-6">
      {/* Teacher Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Faculty Academic Evaluation Portal · Rule 2 Active</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Assigned Subject Examinations & Duties
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Logged in as <span className="font-semibold text-slate-200">{teacherContext.name}</span> (
            {teacherContext.department}). In accordance with institutional policy, this view is filtered to examinations
            and duties in your assigned grades and subjects.
          </p>
        </div>

        <div className="px-4 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300 shrink-0">
          <span className="font-bold block text-sm text-indigo-200">{invigilationDuties.length} Active Duties</span>
          <span>Assigned Invigilator Sessions</span>
        </div>
      </div>

      {/* Invigilation Duties Schedule Strip */}
      {invigilationDuties.length > 0 && (
        <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-5 space-y-3 shadow-md">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Your Invigilation Schedule & Hall Assignments</span>
            </h4>
            <span className="text-[11px] text-slate-400">Report to Exam Control 30 mins prior</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {invigilationDuties.map((duty, dIdx) => (
              <div
                key={dIdx}
                className="p-3.5 rounded-xl bg-slate-950/80 border border-indigo-500/20 flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{duty.paper.subjectName}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                      {duty.className}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{duty.examName}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-300">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    {duty.paper.examDate}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {duty.paper.startTime} - {duty.paper.endTime}
                  </span>
                </div>

                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {duty.paper.roomNumber || 'Assigned Hall'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-slate-400 font-semibold uppercase text-[10px] shrink-0">Filter by Subject:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 focus:outline-none focus:border-blue-500 text-xs w-full sm:w-auto"
          >
            <option value="ALL">All My Assigned Subjects</option>
            {teacherContext.assignedSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-slate-400 text-xs">
          Showing <span className="text-white font-bold">{examinations.length}</span> accessible examination records
        </span>
      </div>

      {/* Examinations Cards List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400">Loading authorized examinations...</p>
          </div>
        ) : examinations.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800 space-y-2">
            <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
            <h4 className="text-sm font-bold text-white">No Examinations Assigned</h4>
            <p className="text-xs text-slate-400">
              There are no examinations scheduled for your assigned subjects or classes.
            </p>
          </div>
        ) : (
          examinations.map((exam) => (
            <ExaminationCard
              key={exam.id}
              examination={exam}
              currentRole="TEACHER"
              onViewHallTicket={(e) => setHallTicketExam(e)}
            />
          ))
        )}
      </div>

      {/* Hall Ticket Preview Modal */}
      {hallTicketExam && (
        <HallTicketModal examination={hallTicketExam} onClose={() => setHallTicketExam(null)} />
      )}
    </div>
  );
};
