/**
 * @file Student Examinations View (Enforcing PRD Section 88: Rule 3)
 * @module @school-diary/frontend/features/examinations/StudentExaminationsView
 * @description Student portal for viewing class examination schedules, paper syllabus, countdowns, and hall tickets.
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Award,
  Download,
  FileText,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  Examination,
  ExaminationService,
} from '../../services/examinationService.js';
import { ExaminationCard } from './ExaminationCard.js';
import { HallTicketModal } from './HallTicketModal.js';

export const StudentExaminationsView: React.FC = () => {
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hallTicketExam, setHallTicketExam] = useState<Examination | null>(null);

  // Student Profile
  const studentProfile = {
    name: 'Aarav Kumar',
    className: 'Class 10',
    section: '10-A',
    admissionNumber: 'ADM-2024-0101',
    rollNumber: '12',
  };

  const fetchStudentExams = async () => {
    setLoading(true);
    setError(null);
    try {
      // In student mode, service / repository scopes automatically to enrolled class
      const res = await ExaminationService.getExaminations({ classId: 'cls-oak-10' });
      setExaminations(res.examinations.filter((e) => e.isPublished));
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve examinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentExams();
  }, []);

  // Find nearest upcoming paper across all scheduled exams
  const todayStr = new Date().toISOString().split('T')[0];
  let nextUpcomingPaper: { examName: string; subjectName: string; examDate: string; startTime: string; duration: number; room: string } | null = null;

  for (const exam of examinations) {
    if (exam.status === 'CANCELLED') continue;
    for (const paper of exam.schedule) {
      if (paper.examDate >= todayStr && !paper.isCancelled) {
        if (!nextUpcomingPaper || paper.examDate < nextUpcomingPaper.examDate) {
          nextUpcomingPaper = {
            examName: exam.name,
            subjectName: paper.subjectName,
            examDate: paper.examDate,
            startTime: paper.startTime,
            duration: paper.durationMinutes,
            room: paper.roomNumber || 'Main Examination Hall',
          };
        }
      }
    }
  }

  // Calculate days remaining
  const daysUntilNextPaper = nextUpcomingPaper
    ? Math.max(0, Math.ceil((new Date(nextUpcomingPaper.examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <div className="space-y-6">
      {/* Student Welcome & Profile Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Student Academic Portal · {studentProfile.className} ({studentProfile.section})</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Welcome, {studentProfile.name}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Roll No: <span className="text-slate-200 font-mono">{studentProfile.rollNumber}</span> · Admission No:{' '}
            <span className="text-slate-200 font-mono">{studentProfile.admissionNumber}</span>. Below are your published
            examination timetables, syllabi, and official admit cards.
          </p>
        </div>

        {examinations.length > 0 && (
          <button
            onClick={() => setHallTicketExam(examinations[0])}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-lg shadow-purple-600/20 shrink-0 self-start md:self-auto"
          >
            <FileText className="w-4 h-4" />
            <span>Download Hall Ticket</span>
          </button>
        )}
      </div>

      {/* Countdown Card */}
      {nextUpcomingPaper && (
        <div className="bg-gradient-to-r from-blue-950/80 via-slate-900 to-indigo-950/80 border border-blue-500/30 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Next Scheduled Examination Paper</span>
            </div>
            <h3 className="text-xl font-bold text-white">{nextUpcomingPaper.subjectName}</h3>
            <p className="text-xs text-slate-300">
              {nextUpcomingPaper.examName} · {nextUpcomingPaper.room}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-xl text-center">
              <span className="text-2xl font-black text-blue-400 block leading-tight">
                {daysUntilNextPaper === 0 ? 'Today' : `${daysUntilNextPaper}d`}
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">
                {daysUntilNextPaper === 0 ? 'Good Luck!' : 'Remaining'}
              </span>
            </div>

            <div className="text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                {nextUpcomingPaper.examDate}
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {nextUpcomingPaper.startTime} ({nextUpcomingPaper.duration} mins)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Published Examination Cards */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400">Loading your examination schedules...</p>
          </div>
        ) : examinations.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800 space-y-2">
            <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
            <h4 className="text-sm font-bold text-white">No Scheduled Examinations</h4>
            <p className="text-xs text-slate-400">
              There are currently no published examinations for {studentProfile.className}.
            </p>
          </div>
        ) : (
          examinations.map((exam) => (
            <ExaminationCard
              key={exam.id}
              examination={exam}
              currentRole="STUDENT"
              onViewHallTicket={(e) => setHallTicketExam(e)}
            />
          ))
        )}
      </div>

      {/* Hall Ticket Modal */}
      {hallTicketExam && (
        <HallTicketModal examination={hallTicketExam} onClose={() => setHallTicketExam(null)} />
      )}
    </div>
  );
};
