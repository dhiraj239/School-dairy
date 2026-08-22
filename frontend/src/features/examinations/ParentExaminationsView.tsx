/**
 * @file Parent Portal Examinations View
 * @module @school-diary/frontend/features/examinations/ParentExaminationsView
 * @description Parent dashboard for monitoring ward's examination timetable, syllabus details, and downloading hall tickets (PRD Section 34, 68).
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  BookOpen,
  Calendar,
  Clock,
  Award,
  Download,
  FileText,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  Examination,
  ExaminationService,
} from '../../services/examinationService.js';
import { ExaminationCard } from './ExaminationCard.js';
import { HallTicketModal } from './HallTicketModal.js';

interface Ward {
  id: string;
  name: string;
  classId: string;
  className: string;
  section: string;
  admissionNumber: string;
  rollNumber: string;
}

export const ParentExaminationsView: React.FC = () => {
  const [wards] = useState<Ward[]>([
    {
      id: 'stu-aarav-01',
      name: 'Aarav Kumar',
      classId: 'cls-oak-10',
      className: 'Class 10',
      section: '10-A',
      admissionNumber: 'ADM-2024-0101',
      rollNumber: '12',
    },
    {
      id: 'stu-diya-02',
      name: 'Diya Kumar',
      classId: 'cls-oak-09',
      className: 'Class 9',
      section: '9-A',
      admissionNumber: 'ADM-2025-0244',
      rollNumber: '08',
    },
  ]);

  const [selectedWardId, setSelectedWardId] = useState<string>(wards[0].id);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hallTicketExam, setHallTicketExam] = useState<Examination | null>(null);

  const activeWard = wards.find((w) => w.id === selectedWardId) || wards[0];

  const fetchWardExaminations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ExaminationService.getExaminations({ classId: activeWard.classId });
      setExaminations(res.examinations.filter((e) => e.isPublished));
    } catch (err: any) {
      setError(err.message || "Failed to retrieve ward's examinations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWardExaminations();
  }, [selectedWardId]);

  return (
    <div className="space-y-6">
      {/* Parent Header & Ward Switcher */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
            <Users className="w-4 h-4 text-amber-400" />
            <span>Parent Guardian Portal · Academic Timetables</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Ward Examination Schedules
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Review your children's upcoming examination timetables, syllabus scopes, and print official Hall Tickets for
            entry authentication.
          </p>
        </div>

        {/* Ward Selector Pills */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0">
          {wards.map((ward) => (
            <button
              key={ward.id}
              onClick={() => setSelectedWardId(ward.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedWardId === ward.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {ward.name} ({ward.className})
            </button>
          ))}
        </div>
      </div>

      {/* Ward Info Strip */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm">
            {activeWard.name.charAt(0)}
          </div>
          <div>
            <h4 className="font-bold text-white text-sm">{activeWard.name}</h4>
            <span className="text-slate-400">
              {activeWard.className} - {activeWard.section} · Admission No: {activeWard.admissionNumber}
            </span>
          </div>
        </div>

        {examinations.length > 0 && (
          <button
            onClick={() => setHallTicketExam(examinations[0])}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Print Hall Ticket ({activeWard.name})</span>
          </button>
        )}
      </div>

      {/* Examinations List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400">Loading examination timetables for {activeWard.name}...</p>
          </div>
        ) : examinations.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800 space-y-2">
            <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
            <h4 className="text-sm font-bold text-white">No Examinations Scheduled</h4>
            <p className="text-xs text-slate-400">
              There are currently no active or published examinations for {activeWard.className}.
            </p>
          </div>
        ) : (
          examinations.map((exam) => (
            <ExaminationCard
              key={exam.id}
              examination={exam}
              currentRole="PARENT"
              onViewHallTicket={(e) => setHallTicketExam(e)}
            />
          ))
        )}
      </div>

      {/* Hall Ticket Preview Modal */}
      {hallTicketExam && (
        <HallTicketModal
          examination={hallTicketExam}
          studentId={activeWard.id}
          onClose={() => setHallTicketExam(null)}
        />
      )}
    </div>
  );
};
