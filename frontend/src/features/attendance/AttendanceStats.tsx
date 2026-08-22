/**
 * @file Attendance Statistics Component
 * @module @school-diary/frontend/features/attendance/AttendanceStats
 * @description Visual KPI cards for student attendance percentage, present days, absenteeism, streak, and status health (PRD Section 68).
 */

import React from 'react';
import { StudentAttendanceStats } from '../../types/attendance.js';
import { CheckCircle, XCircle, Clock, ShieldAlert, Zap, Award, Calendar } from 'lucide-react';

interface AttendanceStatsProps {
  stats: StudentAttendanceStats;
  compact?: boolean;
}

export const AttendanceStats: React.FC<AttendanceStatsProps> = ({ stats, compact = false }) => {
  const getHealthBadge = (health: StudentAttendanceStats['statusHealth']) => {
    switch (health) {
      case 'EXCELLENT':
        return {
          label: 'Excellent (>92%)',
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          icon: <Award className="w-3.5 h-3.5" />,
        };
      case 'GOOD':
        return {
          label: 'Good (85-92%)',
          bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
          icon: <CheckCircle className="w-3.5 h-3.5" />,
        };
      case 'WARNING':
        return {
          label: 'Warning (75-85%)',
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          icon: <Clock className="w-3.5 h-3.5" />,
        };
      case 'CRITICAL':
        return {
          label: 'Critical (<75%)',
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          icon: <ShieldAlert className="w-3.5 h-3.5" />,
        };
    }
  };

  const healthBadge = getHealthBadge(stats.statusHealth);

  if (compact) {
    return (
      <div className="flex items-center gap-3 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-white">
          <span className="text-emerald-400">{stats.attendancePercentage}%</span>
          <span className="text-slate-400 font-normal">Attendance</span>
        </div>
        <span className="text-slate-700">|</span>
        <div className="text-slate-300">
          <span className="text-emerald-400 font-semibold">{stats.presentDays}</span> Present / {stats.totalWorkingDays} Days
        </div>
        <span className="text-slate-700">|</span>
        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold flex items-center gap-1 ${healthBadge.bg}`}>
          {healthBadge.icon}
          {healthBadge.label}
        </span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* Attendance Percentage Gauge */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Attendance Rate</span>
          <Award className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-black text-white flex items-baseline gap-1">
            <span>{stats.attendancePercentage}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                stats.attendancePercentage >= 85
                  ? 'bg-emerald-500'
                  : stats.attendancePercentage >= 75
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(stats.attendancePercentage, 100)}%` }}
            />
          </div>
        </div>
        <div className="mt-2">
          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold inline-flex items-center gap-1 ${healthBadge.bg}`}>
            {healthBadge.icon}
            {healthBadge.label}
          </span>
        </div>
      </div>

      {/* Present Days */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Present Days</span>
          <CheckCircle className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-black text-emerald-400">{stats.presentDays}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Of {stats.totalWorkingDays} academic days</p>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">FULL ATTENDANCE</div>
      </div>

      {/* Absent Days */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Absences</span>
          <XCircle className="w-4 h-4 text-rose-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-black text-rose-400">{stats.absentDays}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {stats.consecutiveAbsences > 0 ? (
              <span className="text-rose-400 font-semibold">{stats.consecutiveAbsences} consecutive</span>
            ) : (
              '0 consecutive'
            )}
          </p>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">UNEXCUSED LEAVE</div>
      </div>

      {/* Late Arrivals */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Late Arrivals</span>
          <Clock className="w-4 h-4 text-amber-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-black text-amber-400">{stats.lateDays}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Bus / transit delays</p>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">TARDINESS</div>
      </div>

      {/* Excused / Leave */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Excused / Leave</span>
          <Calendar className="w-4 h-4 text-indigo-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-black text-indigo-400">{stats.excusedDays}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Approved medical/sports</p>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">PERMITTED LEAVE</div>
      </div>

      {/* Current Streak */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Active Streak</span>
          <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400/20" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-black text-yellow-400 flex items-baseline gap-1">
            <span>{stats.currentStreak}</span>
            <span className="text-xs font-normal text-slate-400">days</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">Consecutive presence</p>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">ENGAGEMENT</div>
      </div>
    </div>
  );
};
