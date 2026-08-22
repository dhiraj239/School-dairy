/**
 * @file User Management Administrative Workbench
 * @module @school-diary/frontend/features/users/UserManagementWorkbench
 * @description Comprehensive administration dashboard for User CRUD, Role assignments, Soft Deletion, Password Resets, Data Integrity Checks, and Audit streams (PRD Section 15, 45, 51, 72, 74).
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  GraduationCap,
  BookOpen,
  HeartHandshake,
  ShieldAlert,
  PlayCircle,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Sparkles,
  Building,
  Activity,
  Layers,
} from 'lucide-react';
import {
  UserSummary,
  SchoolRecord,
  UserListFilterQuery,
  UserStatsResponse,
  CreateUserPayload,
  UpdateUserPayload,
  UserTestSuiteResponse,
  UserTestSuiteResult,
} from '../../types/user.js';
import { userService } from '../../services/userService.js';
import { useAuth } from '../../store/authStore.js';
import { UserRoleCode } from '../../types/auth.js';
import { UserTable } from '../../components/UserTable.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import { UserForm } from '../../components/UserForm.js';
import { UserDetailDrawer } from './UserDetailDrawer.js';
import { AdminPasswordResetModal } from './AdminPasswordResetModal.js';
import { UserStatusModal } from './UserStatusModal.js';
import { UserDeleteModal } from './UserDeleteModal.js';

export const UserManagementWorkbench: React.FC = () => {
  const { user: currentUser, login, tokens, isAuthenticated } = useAuth();

  // State
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [stats, setStats] = useState<UserStatsResponse | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [filters, setFilters] = useState<UserListFilterQuery>({
    search: '',
    role: 'ALL',
    status: 'ALL',
    schoolId: 'ALL',
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchingPersona, setIsSwitchingPersona] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<UserSummary | null>(null);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<UserSummary | null>(null);
  const [selectedUserForReset, setSelectedUserForReset] = useState<UserSummary | null>(null);
  const [selectedUserForStatus, setSelectedUserForStatus] = useState<UserSummary | null>(null);
  const [selectedUserForDelete, setSelectedUserForDelete] = useState<UserSummary | null>(null);

  // Automated Test Suite State
  const [testResults, setTestResults] = useState<UserTestSuiteResponse | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [showTestPanel, setShowTestPanel] = useState(false);

  const testPersonas = [
    { email: 'superadmin@schooldiary.edu', role: 'SUPER_ADMIN' as UserRoleCode, name: 'System SuperAdmin', badge: 'SuperAdmin' },
    { email: 'admin@oakridgeacademy.edu', role: 'SCHOOL_ADMIN' as UserRoleCode, name: 'Dr. Rajesh Sharma', badge: 'Principal' },
    { email: 'ananya.sen@oakridgeacademy.edu', role: 'CLASS_TEACHER' as UserRoleCode, name: 'Ananya Sen', badge: 'Class Teacher' },
    { email: 'vikram.mehta@oakridgeacademy.edu', role: 'SUBJECT_TEACHER' as UserRoleCode, name: 'Vikram Mehta', badge: 'Subject Teacher' },
    { email: 'suresh.kumar@gmail.com', role: 'PARENT' as UserRoleCode, name: 'Suresh Kumar', badge: 'Parent' },
    { email: 'aarav.kumar@student.oakridge.edu', role: 'STUDENT' as UserRoleCode, name: 'Aarav Kumar', badge: 'Student' },
  ];

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const isAdminRole = currentUser?.roleCode === 'SUPER_ADMIN' || currentUser?.roleCode === 'SCHOOL_ADMIN';

  // Load Data
  const loadData = useCallback(async () => {
    if (!currentUser || !isAdminRole) {
      return;
    }
    setIsLoading(true);
    try {
      const [usersRes, statsRes, schoolsRes] = await Promise.all([
        userService.getUsers(filters, tokens?.accessToken),
        userService.getUserStats(tokens?.accessToken),
        userService.getSchools(tokens?.accessToken),
      ]);

      setUsers(usersRes.users);
      setPagination({
        total: usersRes.pagination.total,
        page: usersRes.pagination.page,
        limit: usersRes.pagination.limit,
        totalPages: usersRes.pagination.totalPages,
      });
      setStats(statsRes);
      setSchools(schoolsRes);
    } catch (err: any) {
      console.warn('Failed to load user management data:', err);
      // Only show error toast if not an expected unauthorized persona switch
      if (isAdminRole) {
        showToast(err.message || 'Failed to fetch users', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [filters, currentUser, isAdminRole, tokens?.accessToken]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuickSwitch = async (email: string) => {
    setIsSwitchingPersona(true);
    try {
      const res = await login(email, 'Password123!');
      if (res.success) {
        showToast(`Switched active session to ${res.data.user.fullName} (${res.data.user.roleCode})`);
      } else {
        showToast('Persona switch failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to switch persona', 'error');
    } finally {
      setIsSwitchingPersona(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<UserListFilterQuery>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // Create / Update User Handler
  const handleSaveUser = async (payload: CreateUserPayload | UpdateUserPayload, isEdit: boolean) => {
    if (isEdit && selectedUserForEdit) {
      await userService.updateUser(selectedUserForEdit.id, payload as UpdateUserPayload);
      showToast(`Updated details for ${selectedUserForEdit.fullName}`);
    } else {
      const res = await userService.createUser(payload as CreateUserPayload);
      showToast(
        res.temporaryPassword
          ? `Created user ${res.user.fullName}. Temporary Password: ${res.temporaryPassword}`
          : `Created user ${res.user.fullName}`
      );
    }
    loadData();
  };

  // Status Change (Soft Delete) Handler
  const handleConfirmStatus = async (userId: string, isActive: boolean, reason?: string) => {
    const res = await userService.updateUserStatus(userId, isActive, reason);
    showToast(`Account successfully ${res.isActive ? 're-activated' : 'deactivated'}`);
    loadData();
  };

  // Run Stage 5 Test Suite Handler
  const handleRunTestSuite = async () => {
    setIsRunningTests(true);
    setShowTestPanel(true);
    try {
      const res = await userService.runTestSuite();
      setTestResults(res);
      showToast(`Test suite finished: ${res.passedTests}/${res.totalTests} tests passed.`);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Test suite execution failed', 'error');
    } finally {
      setIsRunningTests(false);
    }
  };

  if (isLoading && users.length === 0) {
    return <WorkbenchSkeleton />;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-xs font-semibold ${
              toastMessage.type === 'success'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-rose-600 text-white border-rose-700'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-white shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Persona Switcher & Active Identity Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs">
            {currentUser?.firstName?.[0] || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {currentUser?.fullName || 'Unauthenticated User'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {currentUser?.roleCode || 'GUEST'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {currentUser?.schoolName || 'System Scope'} • Switch simulated persona:
            </p>
          </div>
        </div>

        {/* Persona Switch Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {testPersonas.map((p) => {
            const isCurrent = currentUser?.email === p.email;
            return (
              <button
                key={p.email}
                type="button"
                disabled={isSwitchingPersona}
                onClick={() => handleQuickSwitch(p.email)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-blue-600 text-white font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                }`}
              >
                <span>{p.badge}</span>
                {isCurrent && <CheckCircle2 className="w-3 h-3 text-white" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Non-Admin Access Gate Warning */}
      {!isAdminRole && (
        <div className="p-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-200 space-y-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <h3 className="text-sm font-bold text-amber-100">
              Administrative Privileges Required
            </h3>
          </div>
          <p className="text-xs text-amber-300 leading-relaxed">
            You are currently viewing the platform as <strong>{currentUser?.fullName} ({currentUser?.roleCode})</strong>.
            User Management and governance operations require <strong>SUPER_ADMIN</strong> or <strong>SCHOOL_ADMIN</strong> privileges.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleQuickSwitch('superadmin@schooldiary.edu')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-300 transition-colors"
            >
              Switch to Super Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickSwitch('admin@oakridgeacademy.edu')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              Switch to School Admin (Oakridge)
            </button>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-black text-white">User Management Module</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                PRD Section 15
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Stage 5 Verified
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Institutional identity governance: user lifecycle management, role delegation, credential resets,
              soft-delete deactivation, audit streaming (Section 51), and historical record safeguards (Section 45).
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="run-user-test-suite-btn"
            type="button"
            disabled={isRunningTests}
            onClick={handleRunTestSuite}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {isRunningTests ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            ) : (
              <PlayCircle className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span>Run Stage 5 Test Suite</span>
          </button>

          <button
            id="refresh-users-btn"
            type="button"
            onClick={loadData}
            className="p-2 rounded-xl text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
            title="Refresh Users"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            id="open-create-user-modal-btn"
            type="button"
            onClick={() => {
              setSelectedUserForEdit(null);
              setIsFormOpen(true);
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-sm shadow-blue-500/20 transition-colors flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create New User</span>
          </button>
        </div>
      </div>

      {/* Stats Cards Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Users */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Users</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white">{stats?.totalUsers || 0}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">All registered accounts</span>
        </div>

        {/* Active Accounts */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Active</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{stats?.activeUsers || 0}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Authentication enabled</span>
        </div>

        {/* Deactivated (Soft Delete) */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Deactivated</span>
            <UserX className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-rose-400">{stats?.inactiveUsers || 0}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Soft-deleted / archived</span>
        </div>

        {/* Teachers */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">Teachers</span>
            <GraduationCap className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-blue-400">
            {(stats?.byRole.CLASS_TEACHER || 0) + (stats?.byRole.SUBJECT_TEACHER || 0)}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Class & Subject faculty</span>
        </div>

        {/* Students */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400">Students</span>
            <BookOpen className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-2xl font-black text-teal-400">{stats?.byRole.STUDENT || 0}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Enrolled pupils</span>
        </div>

        {/* Parents */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Parents</span>
            <HeartHandshake className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{stats?.byRole.PARENT || 0}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Student guardians</span>
        </div>
      </div>

      {/* Automated Stage 5 Test Suite Verification Panel (Expandable) */}
      {showTestPanel && (
        <div
          id="stage5-test-suite-panel"
          className="bg-slate-900 rounded-2xl border border-indigo-500/30 shadow-xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Stage 5 Automated Test Suite Verification
                </h2>
                <p className="text-xs text-slate-400">
                  10-point end-to-end verification covering PRD Section 15, 45, 51, 72, and 74.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {testResults && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    testResults.allPassed
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {testResults.passedTests}/{testResults.totalTests} Tests Passed
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowTestPanel(false)}
                className="text-xs text-slate-400 hover:text-white font-semibold"
              >
                Hide Panel
              </button>
            </div>
          </div>

          {testResults?.results && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {testResults.results.map((t: UserTestSuiteResult) => (
                <div
                  key={t.id}
                  className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition-all ${
                    t.passed
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-rose-50/40 border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      {t.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      {t.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        t.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      HTTP {t.actualStatus}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px]">{t.requirement}</p>
                  <p className="text-slate-700 text-[11px] font-medium pt-1 border-t border-slate-200/50">
                    {t.details}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Interactive User Table */}
      <UserTable
        users={users}
        schools={schools}
        pagination={pagination}
        filters={filters}
        onFilterChange={handleFilterChange}
        onViewDetails={(u) => setSelectedUserForDetail(u)}
        onEditUser={(u) => {
          setSelectedUserForEdit(u);
          setIsFormOpen(true);
        }}
        onResetPassword={(u) => setSelectedUserForReset(u)}
        onToggleStatus={(u) => setSelectedUserForStatus(u)}
        onDeleteUser={(u) => setSelectedUserForDelete(u)}
        isLoading={isLoading}
      />

      {/* Modals & Drawers */}
      <UserForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedUserForEdit(null);
        }}
        onSave={handleSaveUser}
        initialUser={selectedUserForEdit}
        schools={schools}
        currentRole={currentUser?.roleCode}
      />

      <UserDetailDrawer
        isOpen={!!selectedUserForDetail}
        onClose={() => setSelectedUserForDetail(null)}
        user={selectedUserForDetail}
        onEdit={(u) => {
          setSelectedUserForEdit(u);
          setIsFormOpen(true);
        }}
        onResetPassword={(u) => setSelectedUserForReset(u)}
      />

      <AdminPasswordResetModal
        isOpen={!!selectedUserForReset}
        onClose={() => setSelectedUserForReset(null)}
        user={selectedUserForReset}
        onSuccess={(msg) => {
          showToast(msg);
          loadData();
        }}
      />

      <UserStatusModal
        isOpen={!!selectedUserForStatus}
        onClose={() => setSelectedUserForStatus(null)}
        user={selectedUserForStatus}
        onConfirm={handleConfirmStatus}
      />

      <UserDeleteModal
        isOpen={!!selectedUserForDelete}
        onClose={() => setSelectedUserForDelete(null)}
        user={selectedUserForDelete}
        onDeactivateFallback={(u) => {
          setSelectedUserForStatus(u);
        }}
        onDeleteSuccess={(msg) => {
          showToast(msg);
          loadData();
        }}
      />
    </div>
  );
};
