/**
 * @file Teacher Attendance Roll-Call Interface
 * @module @school-diary/frontend/features/attendance/TeacherAttendanceView
 * @description Teacher interface for recording daily section attendance, bulk marking, past audited modifications, and compliance verification (PRD Sections 27, 45, 51, 85, 88).
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/authStore.js';
import { AttendanceService } from '../../services/attendanceService.js';
import { StructureService } from '../../services/structureService.js';
import {
  AttendanceRecord,
  AttendanceStatus,
  SectionDailyAttendanceSummary,
  UpdateAttendanceDTO,
} from '../../types/attendance.js';
import { SectionEntity, StudentProfile } from '../../types/structure.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  CheckCheck,
  RotateCcw,
  Calendar,
  Layers,
  Users,
  ShieldCheck,
  ShieldAlert,
  Edit3,
  Search,
  Filter,
  Sparkles,
} from 'lucide-react';

interface AttendanceItemDraft {
  studentId: string;
  studentName: string;
  rollNumber?: string;
  admissionNumber?: string;
  avatarUrl?: string;
  status: AttendanceStatus;
  remarks: string;
  existingRecordId?: string;
}

export const TeacherAttendanceView: React.FC = () => {
  const { user } = useAuth();

  // State
  const [sections, setSections] = useState<SectionEntity[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string>('sec-oak-10a');
  const [attendanceDate, setAttendanceDate] = useState<string>('2026-08-19');
  const [academicYearId, setAcademicYearId] = useState<string>('ay-oakridge-2025');

  const [roster, setRoster] = useState<AttendanceItemDraft[]>([]);
  const [dailySummary, setDailySummary] = useState<SectionDailyAttendanceSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Search & Filter within roster
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modification modal state
  const [editModalItem, setEditModalItem] = useState<{
    recordId: string;
    studentName: string;
    date: string;
    currentStatus: AttendanceStatus;
    newStatus: AttendanceStatus;
    reason: string;
    remarks: string;
  } | null>(null);
  const [updatingRecord, setUpdatingRecord] = useState<boolean>(false);

  // Load sections on mount
  useEffect(() => {
    loadSections();
  }, []);

  // Load roster & summary whenever section or date changes
  useEffect(() => {
    if (selectedSectionId && attendanceDate) {
      loadRosterForSectionAndDate(selectedSectionId, attendanceDate);
    }
  }, [selectedSectionId, attendanceDate, academicYearId]);

  if (loading && roster.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const loadSections = async () => {
    try {
      const data = await StructureService.getSections(undefined, user?.schoolId || 'sch-oakridge-001');
      setSections(data);
      if (data.length > 0 && !selectedSectionId) {
        setSelectedSectionId(data[0].id);
      }
    } catch (err) {
      console.warn('Failed to fetch sections:', err);
    }
  };

  const loadRosterForSectionAndDate = async (sectionId: string, date: string) => {
    setLoading(true);
    setFeedback(null);
    try {
      // 1. Fetch enrolled students in this section
      const studentsList = await StructureService.getStudents({ sectionId, schoolId: user?.schoolId });

      // 2. Fetch existing attendance for this section & date
      const summary = await AttendanceService.getSectionDailySummary(sectionId, date, academicYearId);
      setDailySummary(summary);

      const existingMap = new Map<string, AttendanceRecord>();
      summary.records.forEach((r) => existingMap.set(r.studentId, r));

      // 3. Build draft roster combining enrolled students with existing attendance status
      const draftList: AttendanceItemDraft[] = studentsList.map((stu) => {
        const existing = existingMap.get(stu.id);
        return {
          studentId: stu.id,
          studentName: stu.fullName,
          rollNumber: stu.rollNumber,
          admissionNumber: stu.admissionNumber,
          avatarUrl: stu.avatarUrl,
          status: existing ? existing.status : 'PRESENT', // Default to present as per PRD
          remarks: existing?.remarks || '',
          existingRecordId: existing?.id,
        };
      });

      // Sort by roll number
      draftList.sort((a, b) => (a.rollNumber || '').localeCompare(b.rollNumber || ''));
      setRoster(draftList);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.error?.message || err.message || 'Failed to load class attendance roster.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Bulk Actions
  const handleMarkAll = (status: AttendanceStatus) => {
    setRoster((prev) =>
      prev.map((item) => ({
        ...item,
        status,
      }))
    );
  };

  const handleUpdateStudentStatus = (studentId: string, status: AttendanceStatus) => {
    setRoster((prev) =>
      prev.map((item) => (item.studentId === studentId ? { ...item, status } : item))
    );
  };

  const handleUpdateStudentRemarks = (studentId: string, remarks: string) => {
    setRoster((prev) =>
      prev.map((item) => (item.studentId === studentId ? { ...item, remarks } : item))
    );
  };

  // Submit Roll-Call
  const handleSubmitRollCall = async () => {
    if (!selectedSectionId || !attendanceDate) return;
    const currentSection = sections.find((s) => s.id === selectedSectionId);

    setSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        schoolId: user?.schoolId || 'sch-oakridge-001',
        academicYearId,
        classId: currentSection?.classId || 'cls-oak-10',
        sectionId: selectedSectionId,
        date: attendanceDate,
        records: roster.map((r) => ({
          studentId: r.studentId,
          status: r.status,
          remarks: r.remarks,
        })),
      };

      const res = await AttendanceService.recordBulkAttendance(payload);
      setDailySummary(res.summary);
      setFeedback({
        type: 'success',
        message: `Roll-call recorded successfully! ${res.createdCount} entries created, ${res.updatedCount} updated.`,
      });

      // Reload to ensure freshest state and IDs
      await loadRosterForSectionAndDate(selectedSectionId, attendanceDate);
    } catch (err: any) {
      console.warn("Attendance Submit Error:", err?.response?.data?.error);
      const details = err?.response?.data?.error?.details;
      const detailsMsg = details ? `\nDetails: ${JSON.stringify(details)}` : '';
      setFeedback({
        type: 'error',
        message: (err?.response?.data?.error?.message || err.message || 'Failed to submit attendance roll-call.') + detailsMsg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle audited modification
  const handleSaveAuditModification = async () => {
    if (!editModalItem) return;
    if (!editModalItem.reason || editModalItem.reason.trim().length < 5) {
      alert('A detailed reason (minimum 5 characters) is required for attendance modification per PRD Rule 6.');
      return;
    }

    setUpdatingRecord(true);
    try {
      await AttendanceService.updateAttendance(editModalItem.recordId, {
        status: editModalItem.newStatus,
        reason: editModalItem.reason,
        remarks: editModalItem.remarks,
      });

      setFeedback({
        type: 'success',
        message: `Successfully modified attendance for ${editModalItem.studentName} with audit trail.`,
      });
      setEditModalItem(null);
      await loadRosterForSectionAndDate(selectedSectionId, attendanceDate);
    } catch (err: any) {
      alert(err?.response?.data?.error?.message || 'Failed to update attendance record.');
    } finally {
      setUpdatingRecord(false);
    }
  };

  // Filtered roster for search/filter UI
  const filteredRoster = roster.filter((item) => {
    const matchesSearch =
      item.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.rollNumber && item.rollNumber.includes(searchTerm)) ||
      (item.admissionNumber && item.admissionNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selectedSection = sections.find((s) => s.id === selectedSectionId);

  // Counters from current draft
  const presentCount = roster.filter((r) => r.status === 'PRESENT').length;
  const absentCount = roster.filter((r) => r.status === 'ABSENT').length;
  const lateCount = roster.filter((r) => r.status === 'LATE').length;
  const excusedCount = roster.filter((r) => r.status === 'EXCUSED').length;
  const halfDayCount = roster.filter((r) => r.status === 'HALF_DAY').length;
  const totalStudents = roster.length;
  const presentRate = totalStudents > 0 ? ((presentCount + lateCount + excusedCount + halfDayCount * 0.5) / totalStudents) * 100 : 100;

  return (
    <div className="space-y-6">
      {/* Header & Section Selection Card */}
      <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">Class Attendance Register</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> PRD Rule 2 Authorized
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Daily student roll-call, bulk default present marking, and audited past modifications (PRD Sections 27, 45, 51).
              </p>
            </div>
          </div>

          {/* Quick Date Selectors */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setAttendanceDate('2026-08-19')}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                attendanceDate === '2026-08-19'
                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              Today (19 Aug)
            </button>
            <button
              type="button"
              onClick={() => setAttendanceDate('2026-08-18')}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                attendanceDate === '2026-08-18'
                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              Yesterday (18 Aug)
            </button>
            <button
              type="button"
              onClick={() => setAttendanceDate('2026-08-17')}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                attendanceDate === '2026-08-17'
                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              17 Aug
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80">
          {/* Section Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" /> Class & Section
            </label>
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.className} - Section {s.name} ({s.studentCount || 0} students) {s.classTeacherName ? `• ${s.classTeacherName}` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" /> Attendance Date
            </label>
            <input
              type="date"
              value={attendanceDate}
              max="2026-08-19"
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Academic Session */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Academic Session</label>
            <select
              value={academicYearId}
              onChange={(e) => setAcademicYearId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ay-oakridge-2025">2025-2027 (Active Session)</option>
              <option value="ay-oakridge-2024">2024-2025 (Archived)</option>
            </select>
          </div>

          {/* Faculty Assignment Status Badge */}
          <div className="flex flex-col justify-end">
            <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between">
              <div>
                <span className="text-slate-500">Instructor: </span>
                <span className="font-semibold text-white">{user?.firstName || 'Faculty'}</span>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[10px]">
                {user?.roleCode}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Summary KPI Ribbon & Fast Actions */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Attendance Percentage Metric */}
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{presentRate.toFixed(0)}%</span>
            <span className="text-xs text-slate-400 font-medium">Estimated Present</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> {presentCount} Present
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> {absentCount} Absent
            </span>
            {lateCount > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> {lateCount} Late
              </span>
            )}
            {excusedCount > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> {excusedCount} Excused
              </span>
            )}
          </div>
        </div>

        {/* Fast Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll('PRESENT')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30 transition-colors flex items-center gap-1.5"
          >
            <CheckCheck className="w-3.5 h-3.5" /> All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('ABSENT')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600/20 text-rose-300 border border-rose-500/40 hover:bg-rose-600/30 transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> All Absent
          </button>
          <button
            type="button"
            disabled={submitting || loading || roster.length === 0}
            onClick={handleSubmitRollCall}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : 'Submit Roll-Call'}
          </button>
        </div>
      </div>

      {/* Roster Search and Table Card */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 overflow-hidden">
        {/* Table Search Toolbar */}
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search by student name, roll number, or admission ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Statuses ({roster.length})</option>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="LATE">Late</option>
              <option value="EXCUSED">Excused</option>
              <option value="HALF_DAY">Half Day</option>
            </select>
          </div>
        </div>

        {/* Student Roster Table */}
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading class attendance roster...
          </div>
        ) : filteredRoster.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No students found matching current filters for this section.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800/80">
                <tr>
                  <th className="py-3 px-4 w-16">Roll</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Admission No</th>
                  <th className="py-3 px-4 min-w-[320px]">Attendance Status</th>
                  <th className="py-3 px-4">Remarks / Notes</th>
                  <th className="py-3 px-4 text-right w-24">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRoster.map((item) => (
                  <tr key={item.studentId} className="hover:bg-slate-800/40 transition-colors">
                    {/* Roll No */}
                    <td className="py-3 px-4 font-mono font-bold text-slate-300">
                      {item.rollNumber ? `#${item.rollNumber}` : '—'}
                    </td>

                    {/* Student Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                          alt={item.studentName}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover border border-slate-700"
                        />
                        <div>
                          <div className="font-bold text-white">{item.studentName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{selectedSection?.className}</div>
                        </div>
                      </div>
                    </td>

                    {/* Admission No */}
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {item.admissionNumber || '—'}
                    </td>

                    {/* Status Toggles */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {/* PRESENT */}
                        <button
                          type="button"
                          onClick={() => handleUpdateStudentStatus(item.studentId, 'PRESENT')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${
                            item.status === 'PRESENT'
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-emerald-300 hover:border-emerald-500/50'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Present
                        </button>

                        {/* ABSENT */}
                        <button
                          type="button"
                          onClick={() => handleUpdateStudentStatus(item.studentId, 'ABSENT')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${
                            item.status === 'ABSENT'
                              ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-rose-300 hover:border-rose-500/50'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" /> Absent
                        </button>

                        {/* LATE */}
                        <button
                          type="button"
                          onClick={() => handleUpdateStudentStatus(item.studentId, 'LATE')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${
                            item.status === 'LATE'
                              ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-amber-300 hover:border-amber-500/50'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" /> Late
                        </button>

                        {/* EXCUSED */}
                        <button
                          type="button"
                          onClick={() => handleUpdateStudentStatus(item.studentId, 'EXCUSED')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${
                            item.status === 'EXCUSED'
                              ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-indigo-300 hover:border-indigo-500/50'
                          }`}
                        >
                          <AlertCircle className="w-3.5 h-3.5" /> Excused
                        </button>
                      </div>
                    </td>

                    {/* Remarks Input */}
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        placeholder="e.g. Bus delayed, medical note..."
                        value={item.remarks}
                        onChange={(e) => handleUpdateStudentRemarks(item.studentId, e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>

                    {/* Audited Modify Button */}
                    <td className="py-3 px-4 text-right">
                      {item.existingRecordId ? (
                        <button
                          type="button"
                          onClick={() =>
                            setEditModalItem({
                              recordId: item.existingRecordId!,
                              studentName: item.studentName,
                              date: attendanceDate,
                              currentStatus: item.status,
                              newStatus: item.status,
                              reason: '',
                              remarks: item.remarks,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:text-white transition-colors flex items-center gap-1 ml-auto"
                          title="Modify past attendance with mandatory audit reason (PRD Rule 6)"
                        >
                          <Edit3 className="w-3 h-3 text-blue-400" />
                          <span className="text-[11px]">Audit Edit</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-600 font-mono">New</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audited Modification Modal (PRD Section 51, Rule 6) */}
      {editModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Audited Attendance Modification</h3>
                  <p className="text-xs text-slate-400">PRD Section 51 & Business Rule 6 Compliance</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditModalItem(null)}
                className="text-slate-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Student:</span>
                <span className="font-bold text-white">{editModalItem.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Attendance Date:</span>
                <span className="font-mono text-slate-200">{editModalItem.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Status:</span>
                <span className="font-bold text-amber-400">{editModalItem.currentStatus}</span>
              </div>
            </div>

            {/* New Status Picker */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">New Attendance Status</label>
              <div className="grid grid-cols-4 gap-2">
                {(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as AttendanceStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEditModalItem({ ...editModalItem, newStatus: st })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                      editModalItem.newStatus === st
                        ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Mandatory Modification Reason (Rule 6) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>
                  Mandatory Modification Reason <strong className="text-rose-400">*</strong>
                </span>
                <span className="text-[10px] text-slate-500">Min 5 chars</span>
              </label>
              <textarea
                rows={3}
                required
                placeholder="State the exact verified reason for changing this past attendance record (e.g., Parent submitted medical proof on 19-Aug, Front desk error correction)..."
                value={editModalItem.reason}
                onChange={(e) => setEditModalItem({ ...editModalItem, reason: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Remarks */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Updated Remarks (Optional)</label>
              <input
                type="text"
                placeholder="Additional notes..."
                value={editModalItem.remarks}
                onChange={(e) => setEditModalItem({ ...editModalItem, remarks: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditModalItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingRecord || editModalItem.reason.trim().length < 5}
                onClick={handleSaveAuditModification}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition-all shadow-lg shadow-amber-600/20 disabled:opacity-50 flex items-center gap-2"
              >
                {updatingRecord ? 'Logging Audit...' : 'Save & Log Audit Trail'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
