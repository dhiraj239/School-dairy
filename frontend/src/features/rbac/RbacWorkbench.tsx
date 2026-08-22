/**
 * @file RBAC Workbench & Access Policy Studio
 * @module @school-diary/frontend/features/rbac/RbacWorkbench
 * @description Interactive visual studio for RBAC permission matrices, real-time persona simulation, automated business rule test suite, and denial audit inspection.
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  UserCheck,
  Users,
  Search,
  Filter,
  Eye,
  Send,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  BookOpen,
  UserX,
  RefreshCw,
  Trash2,
  Download,
  Info,
  ExternalLink,
  Award,
} from 'lucide-react';
import { useAuth } from '../../store/authStore.js';
import { usePermissions } from '../../hooks/usePermissions.js';
import { rbacClient } from '../../services/rbacService.js';
import {
  PermissionDefinition,
  RoleConfig,
  RolePermissionMatrixItem,
  AuthorizationDenialLog,
  RbacTestSuiteResult,
  AccessEvaluationResult,
} from '../../types/rbac.js';
import { UserRoleCode } from '../../types/auth.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import { useToast } from '../../../../src/context/ToastContext.js';

export const RbacWorkbench: React.FC = () => {
  const { user, login, logout, tokens, isAuthenticated } = useAuth();
  const { can, hasRole, effectivePermissions } = usePermissions();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'matrix' | 'test-suite' | 'simulator' | 'denials' | 'hierarchy'>('matrix');
  const [matrixData, setMatrixData] = useState<RolePermissionMatrixItem[]>([]);
  const [rolesList, setRolesList] = useState<RoleConfig[]>([]);
  const [permissionsList, setPermissionsList] = useState<PermissionDefinition[]>([]);
  const [denialLogs, setDenialLogs] = useState<AuthorizationDenialLog[]>([]);
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSwitchingUser, setIsSwitchingUser] = useState<boolean>(false);

  // Test Suite State
  const [testResults, setTestResults] = useState<RbacTestSuiteResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState<boolean>(false);
  const [testSummary, setTestSummary] = useState<{ total: number; passed: number; failed: number } | null>(null);

  // Live Simulator State
  const [simAction, setSimAction] = useState<string>('mark_attendance_5a');
  const [simLoading, setSimLoading] = useState<boolean>(false);
  const [simResponse, setSimResponse] = useState<any>(null);

  const testAccounts = [
    { email: 'superadmin@schooldiary.edu', role: 'SUPER_ADMIN' as UserRoleCode, name: 'System SuperAdmin', desc: 'IT Director (Level 100)' },
    { email: 'admin@oakridgeacademy.edu', role: 'SCHOOL_ADMIN' as UserRoleCode, name: 'Dr. Rajesh Sharma', desc: 'School Principal (Level 80)' },
    { email: 'ananya.sen@oakridgeacademy.edu', role: 'CLASS_TEACHER' as UserRoleCode, name: 'Ananya Sen', desc: 'Class Teacher 5A (Level 50)' },
    { email: 'vikram.mehta@oakridgeacademy.edu', role: 'SUBJECT_TEACHER' as UserRoleCode, name: 'Vikram Mehta', desc: 'Subject Teacher - Physics (Level 40)' },
    { email: 'suresh.kumar@gmail.com', role: 'PARENT' as UserRoleCode, name: 'Suresh Kumar', desc: 'Parent of Aarav & Diya (Level 20)' },
    { email: 'aarav.kumar@student.oakridge.edu', role: 'STUDENT' as UserRoleCode, name: 'Aarav Kumar', desc: 'Student Grade 5A (Level 10)' },
    { email: 'inactive.student@oakridge.edu', role: 'STUDENT' as UserRoleCode, name: 'Rohan Verma', desc: 'Deactivated Account' },
  ];

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [matrix, roles, perms, denials] = await Promise.all([
        rbacClient.getPermissionMatrix(),
        rbacClient.getRoles(),
        rbacClient.getPermissions(),
        rbacClient.getDenialLogs(tokens?.accessToken),
      ]);
      setMatrixData(matrix);
      setRolesList(roles);
      setPermissionsList(perms);
      setDenialLogs(denials);
    } catch (err) {
      console.warn('Failed to load RBAC data:', err);
      showToast('error', 'Sync Failure', 'Failed to synchronize institutional RBAC policies.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tokens?.accessToken]);

  const handleQuickSwitch = async (email: string) => {
    setIsSwitchingUser(true);
    setSimResponse(null);
    try {
      await login(email, 'Password123!');
      setTimeout(() => {
        loadData();
      }, 300);
    } catch (err) {
      console.warn('Switch user failed:', err);
    } finally {
      setIsSwitchingUser(false);
    }
  };

  const runAutomatedTestSuite = async () => {
    setIsRunningTests(true);
    setTestSummary(null);
    try {
      const data = await rbacClient.runTestSuite();
      setTestResults(data.results);
      setTestSummary({
        total: data.totalTests,
        passed: data.passedCount,
        failed: data.failedCount,
      });
      // Refresh denial logs to capture newly triggered test denials
      const updatedDenials = await rbacClient.getDenialLogs(tokens?.accessToken);
      setDenialLogs(updatedDenials);
    } catch (err) {
      console.warn('Test suite failure:', err);
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleExecuteSimulator = async () => {
    setSimLoading(true);
    setSimResponse(null);
    try {
      let result: any = null;
      const token = tokens?.accessToken;

      switch (simAction) {
        case 'view_diary_5a':
          result = await rbacClient.testDiaryEndpoint('sec-gr5-a', token);
          break;
        case 'post_diary_5a_math':
          result = await rbacClient.testPostDiary(
            {
              sectionId: 'sec-gr5-a',
              subjectId: 'sub-math',
              title: 'Chapter 5 Quadratic Equations Problems',
              content: 'Solve problems 1-15 in homework diary notebook.',
              dueDate: '2026-08-25',
            },
            token
          );
          break;
        case 'post_diary_5a_science':
          result = await rbacClient.testPostDiary(
            {
              sectionId: 'sec-gr5-a',
              subjectId: 'sub-sci',
              title: 'Light Refraction Prism Lab Report',
              content: 'Submit step-by-step experiment log diagrams.',
              dueDate: '2026-08-25',
            },
            token
          );
          break;
        case 'mark_attendance_5a':
          result = await rbacClient.testMarkAttendance(
            { sectionId: 'sec-gr5-a', date: '2026-08-19' },
            token
          );
          break;
        case 'mark_attendance_6a':
          result = await rbacClient.testMarkAttendance(
            { sectionId: 'sec-gr6-a', date: '2026-08-19' },
            token
          );
          break;
        case 'view_student_aarav':
          result = await rbacClient.testStudentRecord('usr-stu-01', token);
          break;
        case 'view_student_unlinked':
          result = await rbacClient.testStudentRecord('usr-stu-99-unknown', token);
          break;
        case 'submit_leave_aarav':
          result = await rbacClient.testSubmitLeave(
            {
              studentId: 'usr-stu-01',
              startDate: '2026-08-22',
              endDate: '2026-08-23',
              reason: 'Family wedding event',
            },
            token
          );
          break;
        case 'publish_circular':
          result = await rbacClient.testPublishCircular(
            {
              title: 'Annual Sports Day 2026 Schedule & Guidelines',
              category: 'EVENT',
              targetAudience: 'ALL',
              content: 'Detailed schedule for all athletic events and uniform dress code.',
            },
            token
          );
          break;
        default:
          break;
      }

      setSimResponse(result);
      if (result?.status < 400) {
        showToast('success', 'Operation Permitted', 'Action successfully authorized by RBAC engine.');
      } else if (result?.status === 403) {
        showToast('error', 'Access Denied', 'Institutional policy blocked this action.');
      } else {
        showToast('warning', 'API Error', result?.data?.message || 'Simulator received an unexpected response.');
      }
      
      // Reload denial logs
      const updatedDenials = await rbacClient.getDenialLogs(token);
      setDenialLogs(updatedDenials);
    } catch (err: any) {
      setSimResponse({ status: 500, data: { success: false, message: err.message } });
    } finally {
      setSimLoading(false);
    }
  };

  const handleClearDenials = async () => {
    if (!tokens?.accessToken) return;
    await rbacClient.clearDenialLogs(tokens.accessToken);
    setDenialLogs([]);
  };

  // Filter modules for Matrix
  const modulesList = ['ALL', ...Array.from(new Set(permissionsList.map((p) => p.module)))];

  const filteredMatrix = matrixData.filter((item) => {
    const matchesModule = selectedModule === 'ALL' || item.module === selectedModule;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.permissionCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesModule && matchesSearch;
  });

  if (isLoading) {
    return <WorkbenchSkeleton />;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Active Persona Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                Stage 4: Role-Based Access Control (RBAC)
              </span>
              <span className="text-xs text-slate-400">PRD Section 13 & 88</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              RBAC Authorization Matrix & Security Policy Studio
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Granular permission matrix across 6 roles, resource-level boundary enforcement, and authorization audit logging.
            </p>
          </div>

          {/* Current Active Persona Badge */}
          <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="h-10 w-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-300">
              {user?.firstName?.[0] || 'G'}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-white">{user?.fullName || 'Guest / Unauthenticated'}</p>
                <span
                  className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                    user?.roleCode === 'SUPER_ADMIN'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : user?.roleCode === 'SCHOOL_ADMIN'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : user?.roleCode === 'CLASS_TEACHER'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                      : user?.roleCode === 'SUBJECT_TEACHER'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : user?.roleCode === 'PARENT'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                  }`}
                >
                  {user?.roleCode || 'ANONYMOUS'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                <span>Permissions: <strong className="text-indigo-300">{effectivePermissions?.permissions.length || 0}</strong></span>
                <span>•</span>
                <span>Level: <strong className="text-slate-300">{effectivePermissions?.hierarchyLevel || 0}</strong></span>
                {effectivePermissions?.accessibleWards?.length ? (
                  <>
                    <span>•</span>
                    <span>Wards: <strong className="text-emerald-400">{effectivePermissions.accessibleWards.length}</strong></span>
                  </>
                ) : null}
              </p>
            </div>
          </div>
        </div>

        {/* 1-Click Persona Simulator Selector */}
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
            Quick Switch Persona Simulator (Simulates Real Login with Role Token):
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
            {testAccounts.map((acc) => {
              const isActive = user?.email.toLowerCase() === acc.email.toLowerCase();
              return (
                <button
                  key={acc.email}
                  onClick={() => handleQuickSwitch(acc.email)}
                  disabled={isSwitchingUser}
                  className={`p-2.5 rounded-xl text-left border text-xs transition-all relative ${
                    isActive
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                  <div className="font-semibold truncate text-[11px] text-slate-200">{acc.name}</div>
                  <div className="text-[10px] font-bold text-indigo-400 truncate uppercase mt-0.5">{acc.role}</div>
                  <div className="text-[9px] text-slate-500 truncate">{acc.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'matrix'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          Role Permission Matrix
          <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px] text-slate-300">
            {filteredMatrix.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('test-suite')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'test-suite'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Play className="w-4 h-4 text-emerald-400" />
          Automated RBAC Test Suite (10 Cases)
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'simulator'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Send className="w-4 h-4 text-amber-400" />
          Resource Scope Simulator
        </button>

        <button
          onClick={() => setActiveTab('denials')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'denials'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          Security Denial Audits (Rule 8)
          {denialLogs.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 text-[10px] border border-rose-500/30">
              {denialLogs.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('hierarchy')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'hierarchy'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-cyan-400" />
          Role Hierarchy Blueprint
        </button>
      </div>

      {/* Tab 1: Interactive Role-Permission Matrix */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
              <span className="text-xs text-slate-400 mr-2 flex items-center gap-1 font-semibold">
                <Filter className="w-3 h-3 text-indigo-400" /> Module:
              </span>
              {modulesList.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedModule(m)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    selectedModule === m
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search permission..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Matrix Grid Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4 w-72">Permission & Scope</th>
                    <th className="py-3.5 px-3">Module</th>
                    <th className="py-3.5 px-3 text-center">Super Admin</th>
                    <th className="py-3.5 px-3 text-center">School Admin</th>
                    <th className="py-3.5 px-3 text-center">Class Teacher</th>
                    <th className="py-3.5 px-3 text-center">Subject Teacher</th>
                    <th className="py-3.5 px-3 text-center">Parent</th>
                    <th className="py-3.5 px-3 text-center">Student</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredMatrix.map((item) => {
                    const isUserRoleAllowed = user ? item.roles[user.roleCode] : false;
                    return (
                      <tr
                        key={item.permissionCode}
                        className={`hover:bg-slate-800/40 transition-colors ${
                          isUserRoleAllowed ? 'bg-indigo-950/10' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-100">{item.name}</div>
                          <div className="text-[11px] font-mono text-indigo-400 mt-0.5">{item.permissionCode}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{item.description}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-950 border border-slate-800 text-slate-300">
                            {item.module}
                          </span>
                        </td>

                        {/* Super Admin */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex justify-center">
                            <span className="h-6 w-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </td>

                        {/* School Admin */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex justify-center">
                            {item.roles.SCHOOL_ADMIN ? (
                              <span className="h-6 w-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="h-6 w-6 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-center text-slate-600">
                                <XCircle className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Class Teacher */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex justify-center">
                            {item.roles.CLASS_TEACHER ? (
                              <span className="h-6 w-6 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="h-6 w-6 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-center text-slate-600">
                                <XCircle className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Subject Teacher */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex justify-center">
                            {item.roles.SUBJECT_TEACHER ? (
                              <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="h-6 w-6 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-center text-slate-600">
                                <XCircle className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Parent */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex justify-center">
                            {item.roles.PARENT ? (
                              <span className="h-6 w-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="h-6 w-6 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-center text-slate-600">
                                <XCircle className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Student */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex justify-center">
                            {item.roles.STUDENT ? (
                              <span className="h-6 w-6 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="h-6 w-6 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-center text-slate-600">
                                <XCircle className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Automated 10-Point Test Suite */}
      {activeTab === 'test-suite' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">Automated RBAC & Business Rules Test Engine</h3>
              <p className="text-xs text-slate-400 mt-1">
                Executes 10 automated test assertions verifying Section 88 Business Rules (Rules 1, 2, 3, 4, 8) and role matrix boundaries.
              </p>
            </div>
            <button
              onClick={runAutomatedTestSuite}
              disabled={isRunningTests}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
            >
              {isRunningTests ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Running 10 Test Cases...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Run RBAC Test Suite
                </>
              )}
            </button>
          </div>

          {testSummary && (
            <div
              className={`p-4 rounded-xl border flex items-center justify-between text-xs ${
                testSummary.failed === 0
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {testSummary.failed === 0 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                )}
                <div>
                  <div className="font-bold text-sm">
                    {testSummary.failed === 0 ? 'All RBAC Test Assertions Passed (10/10)' : `${testSummary.failed} Test(s) Failed`}
                  </div>
                  <div className="text-[11px] opacity-80">
                    Validated Section 88 Rules: Class Teacher scope, Subject Teacher assignment, Parent Ward isolation, Student self-boundary, Account deactivation.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold">
                  {testSummary.passed} PASSED
                </span>
                {testSummary.failed > 0 && (
                  <span className="px-2.5 py-1 rounded bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold">
                    {testSummary.failed} FAILED
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Test Case & Assertion</th>
                  <th className="py-3 px-3">Target Role</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3">Business Rule / PRD Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {testResults.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      Click <strong className="text-emerald-400">"Run RBAC Test Suite"</strong> to execute test assertions against backend policy engine.
                    </td>
                  </tr>
                ) : (
                  testResults.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100">{t.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{t.reason}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-950 border border-slate-800 text-indigo-300">
                          {t.testRole}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[11px] text-slate-300">{t.category}</span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {t.passed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" /> PASS ({t.actualStatus})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-bold">
                            <XCircle className="w-3 h-3" /> FAIL ({t.actualStatus})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[11px] text-slate-400">{t.businessRule}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Resource Scope Simulator */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Simulator Form */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <h3 className="text-base font-bold text-white">Resource Scope Simulator</h3>
              <p className="text-xs text-slate-400 mt-1">
                Trigger real API calls with your active session token to test middleware enforcement live.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1">
              <div className="font-semibold text-slate-200">Active Calling Identity:</div>
              <div className="text-indigo-400 font-mono text-[11px]">{user?.email || 'Unauthenticated'}</div>
              <div className="text-[11px] text-slate-400">
                Role: <strong className="text-white">{user?.roleCode || 'None'}</strong> | Name: {user?.fullName}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Select Action / Protected Endpoint to Invoke:
              </label>
              <select
                value={simAction}
                onChange={(e) => setSimAction(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <optgroup label="Attendance Module (PRD Section 17 & Rule 1)">
                  <option value="mark_attendance_5a">Mark Attendance for Section 5A (Assigned to Ananya)</option>
                  <option value="mark_attendance_6a">Mark Attendance for Section 6A (Unassigned to Ananya)</option>
                </optgroup>
                <optgroup label="Digital Diary & Homework (PRD Section 16 & Rule 2)">
                  <option value="view_diary_5a">View Section 5A Daily Homework Diary</option>
                  <option value="post_diary_5a_science">Post 5A Science Homework (Assigned to Vikram)</option>
                  <option value="post_diary_5a_math">Post 5A Math Homework (Unassigned to Vikram)</option>
                </optgroup>
                <optgroup label="Student Records & Wards (PRD Section 13 & Rule 3, 4)">
                  <option value="view_student_aarav">Access Student Record: Aarav Kumar (Ward of Suresh)</option>
                  <option value="view_student_unlinked">Access Student Record: Unlinked Student (ID: 99)</option>
                  <option value="submit_leave_aarav">Submit Leave Request for Aarav Kumar</option>
                </optgroup>
                <optgroup label="Circulars & Governance (PRD Section 19)">
                  <option value="publish_circular">Publish School-Wide Circular (Admin Only)</option>
                </optgroup>
              </select>
            </div>

            <button
              onClick={handleExecuteSimulator}
              disabled={simLoading}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50"
            >
              {simLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Evaluating Authorization...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Send Request to Endpoint
                </>
              )}
            </button>
          </div>

          {/* Simulator Response Inspector */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Live HTTP Response & RBAC Evaluation</h3>
              {simResponse && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                    simResponse.status < 400
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : simResponse.status === 403
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  HTTP {simResponse.status} {simResponse.status < 400 ? 'OK' : 'FORBIDDEN'}
                </span>
              )}
            </div>

            {simResponse ? (
              <div className="space-y-3 flex-1 flex flex-col">
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                    simResponse.status < 400
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                  }`}
                >
                  {simResponse.status < 400 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="font-bold">
                      {simResponse.data?.message || (simResponse.status < 400 ? 'Access Approved' : 'Access Denied')}
                    </div>
                    {simResponse.data?.error?.code && (
                      <div className="font-mono text-[11px] mt-0.5 opacity-90">
                        Error Code: <strong>{simResponse.data.error.code}</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-auto max-h-72">
                  <pre>{JSON.stringify(simResponse.data, null, 2)}</pre>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                <ShieldCheck className="w-10 h-10 text-slate-600 mb-2" />
                <p className="text-xs">Choose an action on the left and click "Send Request to Endpoint" to inspect live decision telemetry.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Denial Audits */}
      {activeTab === 'denials' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Security Authorization Denial Audit Trail (PRD Section 51 & Rule 8)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Every unauthorized attempt (403 Forbidden / 401 Unauthorized) is systematically logged with IP address, user identity, attempted endpoint, and denial reason.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={loadData}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Logs
              </button>
              {user?.roleCode === 'SUPER_ADMIN' && (
                <button
                  onClick={handleClearDenials}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear Audit Logs
                </button>
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-3">User & Role</th>
                  <th className="py-3 px-3">Endpoint / Method</th>
                  <th className="py-3 px-3">Denial Reason</th>
                  <th className="py-3 px-3">Client IP / Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {denialLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No authorization denial events recorded yet.
                    </td>
                  </tr>
                ) : (
                  denialLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString()}
                        <div className="text-[9px] text-slate-500">{new Date(log.timestamp).toLocaleDateString()}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-200">{log.userEmail || 'Anonymous'}</div>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          {log.roleCode || 'GUEST'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono text-[11px] text-indigo-300">
                          <span className="font-bold text-white">{log.httpMethod}</span> {log.attemptedUrl}
                        </div>
                        {log.requiredPermission && (
                          <div className="text-[10px] text-slate-400">Required: {log.requiredPermission}</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-rose-300 font-medium">{log.denialReason}</div>
                        {log.businessRule && (
                          <div className="text-[10px] text-slate-400 mt-0.5">{log.businessRule}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono text-[10px] text-slate-400">
                        <div>{log.ipAddress}</div>
                        <div className="text-[9px] text-slate-500 truncate max-w-xs">{log.userAgent}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Role Hierarchy Blueprint */}
      {activeTab === 'hierarchy' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rolesList.map((role) => (
            <div
              key={role.code}
              className={`bg-slate-900 border rounded-2xl p-5 space-y-3 shadow-xl relative transition-all ${
                user?.roleCode === role.code
                  ? 'border-indigo-500/80 ring-1 ring-indigo-500 bg-indigo-950/10'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-slate-950 text-indigo-400 border border-slate-800">
                  {role.code}
                </span>
                <span className="text-xs font-bold text-slate-400">Level {role.hierarchyLevel}</span>
              </div>

              <div>
                <h4 className="text-base font-bold text-white">{role.name}</h4>
                <p className="text-xs text-slate-400 mt-1">{role.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
                  <span>Assigned Permissions:</span>
                  <span className="text-indigo-400 font-bold">{role.permissions.length} total</span>
                </div>
                <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto pr-1">
                  {role.permissions.slice(0, 10).map((p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-950 text-slate-400 border border-slate-800"
                    >
                      {p}
                    </span>
                  ))}
                  {role.permissions.length > 10 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-300">
                      +{role.permissions.length - 10} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
