/**
 * @file Parent Guardian Ward Attendance View
 * @module @school-diary/frontend/features/attendance/ParentAttendanceView
 * @description Guardian portal for multi-ward child selection, attendance monitoring, absence alerts, and calendar tracking (PRD Section 19, 27, 68).
 */

import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../services/attendanceService.js';
import { ParentWardAttendanceSummary } from '../../types/attendance.js';
import { AttendanceStats } from './AttendanceStats.js';
import { AttendanceCalendar } from './AttendanceCalendar.js';
import {
  Users,
  Calendar,
  AlertTriangle,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Heart,
  ChevronRight,
} from 'lucide-react';

export const ParentAttendanceView: React.FC = () => {
  const [parentData, setParentData] = useState<{
    parent: any;
    wards: ParentWardAttendanceSummary[];
  } | null>(null);
  const [selectedWardId, setSelectedWardId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'history'>('overview');

  useEffect(() => {
    loadParentWards();
  }, []);

  const loadParentWards = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await attendanceService.getParentWardsOverview();
      setParentData(res);
      if (res.wards && res.wards.length > 0) {
        setSelectedWardId(res.wards[0].studentId);
      }
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || err.message || 'Failed to load parent ward attendance.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/80 rounded-2xl border border-slate-800">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading linked children attendance records...
      </div>
    );
  }

  if (error || !parentData || parentData.wards.length === 0) {
    return (
      <div className="p-8 bg-slate-900/80 rounded-2xl border border-slate-800 text-center text-xs space-y-3">
        <Users className="w-8 h-8 text-amber-400 mx-auto" />
        <div className="text-white font-bold">No Linked Wards Found</div>
        <p className="text-slate-400 max-w-md mx-auto">
          {error || 'No student profiles are linked to your guardian account yet. Please contact the school admissions desk.'}
        </p>
      </div>
    );
  }

  const selectedWard = parentData.wards.find((w) => w.studentId === selectedWardId) || parentData.wards[0];

  return (
    <div className="space-y-6">
      {/* Header & Guardian Profile */}
      <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-purple-600/10 border border-purple-500/20 text-purple-400">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Parent Guardian Portal</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30">
                Guardian Oversight
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Logged in as <strong className="text-slate-200">{parentData.parent?.fullName || 'Parent'}</strong> • Tracking{' '}
              <strong className="text-slate-200">{parentData.wards.length} linked child(ren)</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Multi-Ward Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {parentData.wards.map((ward) => {
          const isSelected = ward.studentId === selectedWardId;
          return (
            <button
              key={ward.studentId}
              type="button"
              onClick={() => setSelectedWardId(ward.studentId)}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-purple-950/40 border-purple-500 shadow-lg shadow-purple-500/10 ring-1 ring-purple-500/40'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
                  {ward.studentName.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-white text-xs">{ward.studentName}</div>
                  <div className="text-[11px] text-slate-400">
                    {ward.className} • Section {ward.sectionName}
                  </div>
                  <div className="text-[10px] text-purple-400 font-semibold">{ward.relationship}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-base font-black text-emerald-400">{ward.stats.attendancePercentage}%</div>
                <div className="text-[9px] text-slate-500 font-mono">ATTENDANCE</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Child KPI Stats */}
      {selectedWard && (
        <div className="space-y-6 animate-in fade-in">
          {/* Absence Alert Banner if < 75% or consecutive absences */}
          {selectedWard.stats.attendancePercentage < 75 && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <div>
                <span className="font-bold">Critical Attendance Notice:</span> {selectedWard.studentName}'s attendance is currently at{' '}
                <strong>{selectedWard.stats.attendancePercentage}%</strong>, which falls below the mandatory 75% minimum required for annual examination clearance.
              </div>
            </div>
          )}

          {/* KPI Cards */}
          <AttendanceStats stats={selectedWard.stats} />

          {/* Child View Navigation */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4" /> Monthly Calendar
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'history'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Users className="w-4 h-4" /> Recent Attendance Records ({selectedWard.recentRecords.length})
            </button>
          </div>

          {/* Calendar View */}
          {activeTab === 'overview' && (
            <AttendanceCalendar records={selectedWard.recentRecords} />
          )}

          {/* Recent Records Table */}
          {activeTab === 'history' && (
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800/80">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Remarks / Verified Reason</th>
                      <th className="py-3 px-4 text-right">Recorded By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {selectedWard.recentRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-white">{rec.date}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              rec.status === 'PRESENT'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : rec.status === 'ABSENT'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                : rec.status === 'LATE'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{rec.remarks || 'Standard attendance entry'}</td>
                        <td className="py-3 px-4 text-right font-mono text-slate-400 text-[11px]">
                          {rec.recordedByName || 'Class Teacher'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
