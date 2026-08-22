/**
 * @file Attendance Calendar Component
 * @module @school-diary/frontend/features/attendance/AttendanceCalendar
 * @description Month-view calendar displaying daily attendance status dots, badges, remarks, and interactive inspection (PRD Section 27 & 68).
 */

import React, { useState } from 'react';
import { AttendanceRecord, AttendanceStatus } from '../../types/attendance.js';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Clock, AlertCircle, Calendar as CalendarIcon, Info } from 'lucide-react';

interface AttendanceCalendarProps {
  records: AttendanceRecord[];
  onSelectDate?: (dateStr: string, record?: AttendanceRecord) => void;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ records, onSelectDate }) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 1)); // August 2026 default
  const [selectedDayRecord, setSelectedDayRecord] = useState<AttendanceRecord | null>(null);
  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);

  // Map date -> AttendanceRecord
  const recordMap = new Map<string, AttendanceRecord>();
  records.forEach((r) => recordMap.set(r.date, r));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun, 1 = Mon ...
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getStatusStyles = (status?: AttendanceStatus) => {
    switch (status) {
      case 'PRESENT':
        return {
          bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30',
          dot: 'bg-emerald-500',
          label: 'Present',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />,
        };
      case 'ABSENT':
        return {
          bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30',
          dot: 'bg-rose-500',
          label: 'Absent',
          icon: <XCircle className="w-3.5 h-3.5 text-rose-400" />,
        };
      case 'LATE':
        return {
          bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30',
          dot: 'bg-amber-500',
          label: 'Late',
          icon: <Clock className="w-3.5 h-3.5 text-amber-400" />,
        };
      case 'EXCUSED':
        return {
          bg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 hover:bg-indigo-500/30',
          dot: 'bg-indigo-500',
          label: 'Excused Leave',
          icon: <AlertCircle className="w-3.5 h-3.5 text-indigo-400" />,
        };
      case 'HALF_DAY':
        return {
          bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40 hover:bg-purple-500/30',
          dot: 'bg-purple-500',
          label: 'Half Day',
          icon: <Clock className="w-3.5 h-3.5 text-purple-400" />,
        };
      default:
        return {
          bg: 'bg-slate-900/40 text-slate-400 border-slate-800/60 hover:bg-slate-800/50',
          dot: 'bg-transparent',
          label: 'Holiday / No Record',
          icon: null,
        };
    }
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Calendar cells
  const calendarCells = [];

  // Empty cells before first day
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(<div key={`empty-${i}`} className="min-h-[72px] p-2 bg-slate-950/40 border border-slate-900/60 rounded-xl opacity-20" />);
  }

  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const record = recordMap.get(dayStr);
    const dayOfWeek = new Date(year, month, d).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const styles = getStatusStyles(record?.status);

    calendarCells.push(
      <button
        key={dayStr}
        type="button"
        onClick={() => {
          setSelectedDayStr(dayStr);
          setSelectedDayRecord(record || null);
          onSelectDate?.(dayStr, record);
        }}
        className={`min-h-[72px] p-2 rounded-xl border text-left transition-all flex flex-col justify-between group relative ${
          selectedDayStr === dayStr ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-950' : ''
        } ${
          record
            ? styles.bg
            : isWeekend
            ? 'bg-slate-950/60 border-slate-900/80 text-slate-600'
            : 'bg-slate-900/30 border-slate-800/50 text-slate-400 hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between w-full">
          <span className={`text-xs font-bold ${record ? 'text-white' : isWeekend ? 'text-slate-600' : 'text-slate-400'}`}>
            {d}
          </span>
          {record && <div className={`w-2 h-2 rounded-full ${styles.dot}`} />}
        </div>

        {record ? (
          <div className="mt-1">
            <span className="text-[10px] font-semibold tracking-tight line-clamp-1 flex items-center gap-1">
              {styles.label}
            </span>
            {record.remarks && (
              <span className="text-[9px] text-slate-300 line-clamp-1 opacity-80">{record.remarks}</span>
            )}
          </div>
        ) : isWeekend ? (
          <span className="text-[9px] text-slate-600 font-mono">Weekend</span>
        ) : (
          <span className="text-[9px] text-slate-600 font-mono">—</span>
        )}
      </button>
    );
  }

  return (
    <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 space-y-4">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">{monthName}</h3>
            <p className="text-xs text-slate-400">Interactive Student Attendance Calendar</p>
          </div>
        </div>

        {/* Month Navigation & Today Jump */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentDate(new Date(2026, 7, 1))}
            className="px-2.5 py-1 text-xs font-medium bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 hover:text-white transition-colors"
          >
            Current Term
          </button>
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
        <span className="font-semibold text-slate-400 mr-1">Legend:</span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Present
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/40">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Absent
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Late
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Excused Leave
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Half Day
        </span>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400">
        {daysOfWeek.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2">{calendarCells}</div>

      {/* Selected Day Details Box */}
      {selectedDayStr && (
        <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-blue-400">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                <span>Date: {selectedDayStr}</span>
                {selectedDayRecord && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusStyles(selectedDayRecord.status).bg}`}>
                    {selectedDayRecord.status}
                  </span>
                )}
              </div>
              <p className="text-slate-400 mt-0.5">
                {selectedDayRecord ? (
                  <span>
                    Remarks: <strong className="text-slate-200">{selectedDayRecord.remarks || 'No remarks recorded.'}</strong> • Recorded by {selectedDayRecord.recordedByName || 'Faculty'}
                  </span>
                ) : (
                  'No attendance entry found for this date.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedDayStr(null);
              setSelectedDayRecord(null);
            }}
            className="text-slate-400 hover:text-white text-[11px] underline"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
