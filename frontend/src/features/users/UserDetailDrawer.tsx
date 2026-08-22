/**
 * @file User Detail & Activity Audit Inspector Drawer
 * @module @school-diary/frontend/features/users/UserDetailDrawer
 * @description In-depth inspector for User profile, Institutional Historical record links, Accessible Wards, and PRD Section 51 Activity Audit Trails.
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Building,
  Shield,
  Calendar,
  Clock,
  Database,
  Lock,
  CheckCircle2,
  AlertCircle,
  Activity,
  GraduationCap,
  Users,
  Key,
} from 'lucide-react';
import { UserSummary, UserDetailExtended } from '../../types/user.js';
import { userService } from '../../services/userService.js';

interface UserDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSummary | null;
  onEdit: (user: UserSummary) => void;
  onResetPassword: (user: UserSummary) => void;
}

export const UserDetailDrawer: React.FC<UserDetailDrawerProps> = ({
  isOpen,
  onClose,
  user,
  onEdit,
  onResetPassword,
}) => {
  const [extendedDetail, setExtendedDetail] = useState<UserDetailExtended | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'HISTORICAL' | 'ACTIVITY'>('OVERVIEW');

  useEffect(() => {
    if (isOpen && user) {
      setIsLoading(true);
      userService
        .getUserById(user.id)
        .then((data) => setExtendedDetail(data))
        .catch((err) => console.warn('Failed to load user detail:', err))
        .finally(() => setIsLoading(false));
    } else {
      setExtendedDetail(null);
      setActiveTab('OVERVIEW');
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const current = extendedDetail || user;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-sm flex justify-end">
      <div
        id="user-detail-drawer"
        className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
              alt={user.fullName}
              className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shrink-0 object-cover shadow-sm"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 truncate">{user.fullName}</h2>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            id="close-user-detail-drawer"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-white gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('OVERVIEW')}
            className={`py-3 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'OVERVIEW'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Profile & Affiliations
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('HISTORICAL')}
            className={`py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'HISTORICAL'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Data Integrity ({user.historicalRecordCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ACTIVITY')}
            className={`py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'ACTIVITY'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Audit Trail</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="py-20 text-center text-slate-400">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs">Loading user record details...</p>
            </div>
          ) : activeTab === 'OVERVIEW' ? (
            /* Tab 1: Overview */
            <div className="space-y-6">
              {/* Status & Key Indicators */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Account Status
                  </span>
                  <div className="flex items-center gap-1.5">
                    {user.isActive ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-sm font-bold text-emerald-700">Active</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                        <span className="text-sm font-bold text-rose-700">Deactivated</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Assigned Role
                  </span>
                  <span className="text-sm font-bold text-slate-800">{user.roleName}</span>
                </div>
              </div>

              {/* Contact & Meta */}
              <div className="p-4 rounded-xl border border-slate-200 space-y-3 bg-white">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Account Information</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Email
                    </span>
                    <span className="font-semibold text-slate-800 font-mono">{user.email}</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone
                    </span>
                    <span className="font-semibold text-slate-800">{user.phoneNumber || 'Not provided'}</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400" /> Institution
                    </span>
                    <span className="font-semibold text-slate-800">{user.schoolName}</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> Account Created
                    </span>
                    <span className="font-semibold text-slate-800">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> Last Active Login
                    </span>
                    <span className="font-semibold text-slate-800">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never logged in'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Linked Wards (for Parents) */}
              {extendedDetail?.accessibleWards && extendedDetail.accessibleWards.length > 0 && (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
                  <div className="flex items-center gap-2 text-amber-800">
                    <Users className="w-4 h-4 text-amber-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">Linked Student Wards (Rule 3)</h3>
                  </div>
                  <div className="space-y-2">
                    {extendedDetail.accessibleWards.map((w) => (
                      <div
                        key={w.studentId}
                        className="p-3 bg-white rounded-lg border border-amber-200/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-800">
                            {w.firstName} {w.lastName}
                          </p>
                          <p className="text-slate-500 text-[11px]">
                            {w.grade} - Section {w.section}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                          {w.relationship}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Assigned Classes (for Teachers) */}
              {extendedDetail?.assignedClasses && extendedDetail.assignedClasses.length > 0 && (
                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
                  <div className="flex items-center gap-2 text-blue-800">
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">Assigned Classes & Subjects</h3>
                  </div>
                  <div className="space-y-2">
                    {extendedDetail.assignedClasses.map((cls) => (
                      <div
                        key={cls.classId + (cls.subjectName || '')}
                        className="p-3 bg-white rounded-lg border border-blue-200/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-800">
                            {cls.className} - {cls.sectionName}
                          </p>
                          <p className="text-slate-500 text-[11px]">
                            {cls.subjectName ? `Subject: ${cls.subjectName}` : 'All Subjects'}
                          </p>
                        </div>
                        {cls.isClassTeacher && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-semibold">
                            Class Coordinator
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === 'HISTORICAL' ? (
            /* Tab 2: Historical Integrity Guard */
            <div className="space-y-5">
              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-3">
                <div className="flex items-start gap-3">
                  <Database className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-indigo-900">Institutional Historical Integrity (PRD Section 45 & 72)</h3>
                    <p className="text-xs text-indigo-700 mt-1 leading-relaxed">
                      To preserve institutional data integrity, educational regulations prohibit the permanent deletion
                      of user accounts linked to active academic history (attendance records, daily diary submissions, or
                      ward relationships).
                    </p>
                  </div>
                </div>
              </div>

              {/* Records Breakdown Card */}
              {extendedDetail?.historicalRecords && (
                <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Linked Record Inventory
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                      {extendedDetail.historicalRecords.totalRecords} Total Records
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                    "{extendedDetail.historicalRecords.summary}"
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">Attendance Records</span>
                      <span className="text-base font-bold text-slate-800">
                        {extendedDetail.historicalRecords.attendanceRecords}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">Diary & Homework</span>
                      <span className="text-base font-bold text-slate-800">
                        {extendedDetail.historicalRecords.diaryEntries}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">Leave Approvals/Requests</span>
                      <span className="text-base font-bold text-slate-800">
                        {extendedDetail.historicalRecords.leaveApplications}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">Published Circulars</span>
                      <span className="text-base font-bold text-slate-800">
                        {extendedDetail.historicalRecords.circularsPublished}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                    <p className="font-semibold">Soft-Delete Mandate:</p>
                    <p className="mt-0.5 text-[11px] text-amber-800">
                      Attempting to DELETE this user will trigger HTTP 409 Conflict. To retire this user, please choose
                      "Deactivate Account" instead.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Tab 3: Activity & Audit Trail (PRD Section 51) */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Recent Audit Events</h3>
                <span className="text-[11px] text-slate-400">PRD Section 51 Audit Logging</span>
              </div>

              {extendedDetail?.recentActivity && extendedDetail.recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {extendedDetail.recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5 text-xs shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-blue-500" />
                          {act.action}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {new Date(act.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-600">{act.description}</p>
                      <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400 border-t border-slate-100">
                        <span>By: {act.performedBy.name}</span>
                        <span>IP: {act.ipAddress}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <Activity className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p>No audit activity recorded yet for this account.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              id="drawer-edit-btn"
              type="button"
              onClick={() => {
                onClose();
                onEdit(user);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
            >
              Edit Profile
            </button>
            <button
              id="drawer-reset-pwd-btn"
              type="button"
              onClick={() => {
                onClose();
                onResetPassword(user);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5 text-emerald-600" />
              <span>Reset Password</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
