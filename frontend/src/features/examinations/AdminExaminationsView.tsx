/**
 * @file Admin Examinations Management View
 * @module @school-diary/frontend/features/examinations/AdminExaminationsView
 * @description Comprehensive administrative interface for scheduling, updating, publishing, and managing institutional examinations (PRD Section 34, 85).
 */

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  Layers,
  BookOpen,
  Award,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Clock,
  Download,
} from 'lucide-react';
import {
  Examination,
  ExaminationStats,
  ExaminationFilterQuery,
  ExamStatus,
  ExamType,
  ExaminationService,
} from '../../services/examinationService.js';
import { ExaminationCard } from './ExaminationCard.js';
import { ExaminationForm } from './ExaminationForm.js';
import { HallTicketModal } from './HallTicketModal.js';

export const AdminExaminationsView: React.FC = () => {
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [stats, setStats] = useState<ExaminationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [search, setSearch] = useState('');
  const [classId, setClassId] = useState('ALL');
  const [examType, setExamType] = useState<ExamType | 'ALL'>('ALL');
  const [status, setStatus] = useState<ExamStatus | 'ALL'>('ALL');
  const [timeframe, setTimeframe] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');

  // Modal / Form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Examination | null>(null);
  const [hallTicketExam, setHallTicketExam] = useState<Examination | null>(null);
  const [deletingExamId, setDeletingExamId] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchExaminations = async () => {
    setLoading(true);
    setError(null);
    try {
      const query: ExaminationFilterQuery = {
        search: search || undefined,
        classId: classId !== 'ALL' ? classId : undefined,
        examType: examType !== 'ALL' ? examType : undefined,
        status: status !== 'ALL' ? status : undefined,
        timeframe: timeframe !== 'all' ? timeframe : undefined,
      };

      const res = await ExaminationService.getExaminations(query);
      setExaminations(res.examinations);
      setStats(res.stats);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve examinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExaminations();
  }, [classId, examType, status, timeframe]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchExaminations();
  };

  const handleOpenCreate = () => {
    setEditingExam(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (exam: Examination) => {
    setEditingExam(exam);
    setIsFormOpen(true);
  };

  const handleFormSave = (savedExam: Examination) => {
    setIsFormOpen(false);
    setEditingExam(null);
    setActionSuccess(
      editingExam ? `Successfully updated "${savedExam.name}".` : `Scheduled new examination "${savedExam.name}".`
    );
    setTimeout(() => setActionSuccess(null), 4000);
    fetchExaminations();
  };

  const handleStatusChange = async (id: string, newStatus: ExamStatus) => {
    try {
      const updated = await ExaminationService.updateStatus(id, newStatus);
      setActionSuccess(`Status updated to "${newStatus}" for ${updated.name}`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchExaminations();
    } catch (err: any) {
      setError(err.message || 'Failed to update examination status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingExamId) return;
    try {
      await ExaminationService.deleteExamination(deletingExamId);
      setDeletingExamId(null);
      setActionSuccess('Examination record successfully deleted.');
      setTimeout(() => setActionSuccess(null), 4000);
      fetchExaminations();
    } catch (err: any) {
      setError(err.message || 'Failed to delete examination');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-blue-400" />
            Institutional Examinations & Assessments
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure examination timetables, assign invigilators, manage result publication workflows, and generate
            hall tickets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchExaminations}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-lg shadow-blue-600/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Examination</span>
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics Header Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
            <span className="text-[11px] text-slate-400 uppercase font-semibold block">Total Exams</span>
            <span className="text-xl font-bold text-white mt-1 block">{stats.totalExams}</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
            <span className="text-[11px] text-blue-400 uppercase font-semibold block">Scheduled</span>
            <span className="text-xl font-bold text-blue-400 mt-1 block">{stats.scheduledExams}</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
            <span className="text-[11px] text-amber-400 uppercase font-semibold block">In Progress</span>
            <span className="text-xl font-bold text-amber-400 mt-1 block">{stats.inProgressExams}</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
            <span className="text-[11px] text-emerald-400 uppercase font-semibold block">Completed</span>
            <span className="text-xl font-bold text-emerald-400 mt-1 block">{stats.completedExams}</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
            <span className="text-[11px] text-purple-400 uppercase font-semibold block">Results Out</span>
            <span className="text-xl font-bold text-purple-400 mt-1 block">{stats.resultsPublishedExams}</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
            <span className="text-[11px] text-slate-400 uppercase font-semibold block">Total Papers</span>
            <span className="text-xl font-bold text-slate-200 mt-1 block">{stats.totalPapersScheduled}</span>
          </div>
        </div>
      )}

      {/* Main Form Drawer / Modal */}
      {isFormOpen && (
        <ExaminationForm
          initialExam={editingExam}
          onSave={handleFormSave}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingExam(null);
          }}
        />
      )}

      {/* Search & Filter Bar */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by exam title, class, subject name, invigilator, or syllabus..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            Search
          </button>
        </form>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
          {/* Class Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Class</label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Classes</option>
              <option value="cls-oak-10">Class 10</option>
              <option value="cls-oak-09">Class 9</option>
              <option value="cls-oak-06">Class 6</option>
            </select>
          </div>

          {/* Exam Type Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Type</label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value as any)}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Assessment Types</option>
              <option value="TERM_EXAM">Term / Mid-Term Exam</option>
              <option value="UNIT_TEST">Unit / Periodic Test</option>
              <option value="HALF_YEARLY">Half-Yearly</option>
              <option value="ANNUAL">Annual Exam</option>
              <option value="MOCK_EXAM">Mock Board Exam</option>
              <option value="PRACTICAL">Practical Lab Exam</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="RESULTS_PUBLISHED">Results Published</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Timeframe Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Time Horizon</label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Timelines</option>
              <option value="upcoming">Upcoming Exams</option>
              <option value="ongoing">Currently Active</option>
              <option value="completed">Concluded / Past</option>
            </select>
          </div>
        </div>
      </div>

      {/* Examinations List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400">Loading examinations and schedules...</p>
          </div>
        ) : examinations.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-slate-800 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
            <h4 className="text-base font-bold text-white">No Examinations Found</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No examination records matched your current query or filter criteria. Click below to schedule a new
              assessment.
            </p>
            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
            >
              Schedule New Examination
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {examinations.map((exam) => (
              <ExaminationCard
                key={exam.id}
                examination={exam}
                currentRole="ADMIN"
                onEdit={handleOpenEdit}
                onDelete={(id) => setDeletingExamId(id)}
                onStatusChange={handleStatusChange}
                onViewHallTicket={(e) => setHallTicketExam(e)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingExamId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Confirm Examination Deletion</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete this examination and all associated subject paper schedules? This action
              will be preserved in the audit log.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeletingExamId(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hall Ticket Preview Modal */}
      {hallTicketExam && (
        <HallTicketModal examination={hallTicketExam} onClose={() => setHallTicketExam(null)} />
      )}
    </div>
  );
};
