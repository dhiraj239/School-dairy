/**
 * @file Student Attendance View Component
 * @module @school-diary/frontend/features/attendance/StudentAttendanceView
 * @description Pupil attendance dashboard displaying statistics, interactive monthly calendar, streak counters, and historical logs (PRD Sections 27 & 68).
 */

import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../services/attendanceService.js';
import { AttendanceStats } from './AttendanceStats.js';
import { AttendanceCalendar } from './AttendanceCalendar.js';
import {
  StudentAttendanceStats,
  AttendanceRecord,
  AttendanceMonthlyTrend,
} from '../../types/attendance.js';
import { StudentProfile } from '../../types/structure.js';
import {
  GraduationCap,
  Calendar,
  BarChart3,
  ListOrdered,
  Award,
  Zap,
  TrendingUp,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface StudentAttendanceViewProps {
  studentId?: string; // Optional: if provided, loads this specific student; otherwise loads self (/me)
  academicYearId?: string;
}

export const StudentAttendanceView: React.FC<StudentAttendanceViewProps> = ({
  studentId,
  academicYearId = 'ay-oakridge-2025',
}) => {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [stats, setStats] = useState<StudentAttendanceStats | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<AttendanceMonthlyTrend[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'calendar' | 'trends' | 'history'>('calendar');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchDate, setSearchDate] = useState<string>('');

  useEffect(() => {
    loadAttendanceData();
  }, [studentId, academicYearId]);

  const loadAttendanceData = async () => {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (studentId) {
        data = await attendanceService.getStudentAttendance(studentId, academicYearId);
      } else {
        data = await attendanceService.getMyAttendance(academicYearId);
      }

      setStudent(data.student);
      setStats(data.stats);
      setRecords(data.recentRecords);
      setMonthlyTrends(data.monthlyTrends);
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || err.message || 'Failed to load attendance profile.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Present
          </span>
        );
      case 'ABSENT':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Absent
          </span>
        );
      case 'LATE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Late
          </span>
        );
      case 'EXCUSED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Excused
          </span>
        );
      case 'HALF_DAY':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Half Day
          </span>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/80 rounded-2xl border border-slate-800">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading student attendance records...
      </div>
    );
  }

  if (error || !student || !stats) {
    return (
      <div className="p-8 bg-slate-900/80 rounded-2xl border border-slate-800 text-center text-xs space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
        <div className="text-white font-bold">Attendance Profile Unavailable</div>
        <p className="text-slate-400 max-w-md mx-auto">{error || 'No attendance data found for this pupil profile.'}</p>
      </div>
    );
  }

  // Filtered records for history table
  const filteredHistory = records.filter((r) => {
    const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
    const matchDate = !searchDate || r.date.includes(searchDate);
    return matchStatus && matchDate;
  });

  return (
    <div className="space-y-6">
      {/* Student Profile Header Card */}
      <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={student.avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'}
            alt={student.fullName}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-2xl object-cover border-2 border-blue-500/40 shadow-md shadow-blue-500/10"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">{student.fullName}</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                Pupil
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              <strong className="text-slate-200">{student.currentClassName || 'Class 10'}</strong> • Section{' '}
              <strong className="text-slate-200">{student.currentSectionName || 'A'}</strong> • Roll{' '}
              <span className="font-mono text-slate-300">#{student.rollNumber || '12'}</span> • Admission{' '}
              <span className="font-mono text-slate-300">{student.admissionNumber}</span>
            </p>
          </div>
        </div>

        {/* Quick Streak Ribbon */}
        <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs">
          <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400/20" />
          <div>
            <div className="text-[11px] text-slate-400">Attendance Streak</div>
            <div className="font-bold text-white">
              {stats.currentStreak} Consecutive Days on Time
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <AttendanceStats stats={stats} />

      {/* View Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'calendar'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4" /> Monthly Calendar View
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('trends')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'trends'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Monthly Trends & Consistency
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'history'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <ListOrdered className="w-4 h-4" /> Complete Attendance Log ({records.length})
        </button>
      </div>

      {/* Tab 1: Interactive Monthly Calendar */}
      {activeTab === 'calendar' && <AttendanceCalendar records={records} />}

      {/* Tab 2: Monthly Trends & Consistency */}
      {activeTab === 'trends' && (
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <h3 className="text-base font-bold text-white">Monthly Attendance Consistency</h3>
          </div>
          <p className="text-xs text-slate-400">
            Term attendance trends tracking presence percentages and academic compliance across sessions.
          </p>

          <div className="space-y-3 pt-2">
            {monthlyTrends.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No monthly records compiled yet.</div>
            ) : (
              monthlyTrends.map((trend) => (
                <div key={trend.month} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{trend.monthLabel}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400">{trend.workingDays} working days</span>
                      <span className="font-bold text-emerald-400">{trend.presentRate}% Present</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-500"
                      style={{ width: `${trend.presentRate}%` }}
                    />
                    <div
                      className="bg-rose-500 h-full transition-all duration-500"
                      style={{ width: `${trend.absentRate}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Detailed History Table */}
      {activeTab === 'history' && (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 overflow-hidden">
          {/* Filter Bar */}
          <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Filter by date (YYYY-MM-DD)..."
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-xs text-slate-400">Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Entries ({records.length})</option>
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LATE">Late</option>
                <option value="EXCUSED">Excused</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800/80">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Recorded By</th>
                  <th className="py-3 px-4">Remarks</th>
                  <th className="py-3 px-4 text-right">Session</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredHistory.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-white">{rec.date}</td>
                    <td className="py-3 px-4">{getStatusBadge(rec.status)}</td>
                    <td className="py-3 px-4 text-slate-300">
                      <div className="font-medium">{rec.recordedByName || 'Class Teacher'}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{rec.recordedByRole}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{rec.remarks || '—'}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500 text-[11px]">
                      {rec.className} • Sec {rec.sectionName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
