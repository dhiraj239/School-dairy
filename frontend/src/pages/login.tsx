/**
 * @file User Login Screen
 * @module @school-diary/frontend/pages/login
 * @description Authentication form featuring credentials validation, role switcher presets, and session initialization (PRD Section 14).
 */

import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Users,
  Building2,
  BookOpen,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../store/authStore.js';
import { authApiClient } from '../services/authService.js';
import { TestAccountInfo } from '../types/auth.js';

interface LoginPageProps {
  onNavigateToRegister?: () => void;
  onNavigateToRegisterRole?: (roleCode: string) => void;
  onNavigateToForgot?: () => void;
  onNavigateToWorkbench?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateToRegister,
  onNavigateToRegisterRole,
  onNavigateToForgot,
  onNavigateToWorkbench,
}) => {
  const { login, user, isAuthenticated, logout, isLoading, error, clearError } = useAuth();

  const [email, setEmail] = useState('admin@oakridgeacademy.edu');
  const [password, setPassword] = useState('Password123!');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [testAccounts, setTestAccounts] = useState<TestAccountInfo[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);


  useEffect(() => {
    authApiClient.getTestAccounts().then((res) => {
      if (res.success && res.data) {
        setTestAccounts(res.data);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!email.trim() || !password) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    const res = await login(email, password, rememberMe);
    setIsSubmitting(false);

    if (!res.success) {
      setFormError(res.error?.message || res.message || 'Login failed.');
    }
  };

  const handleSelectRolePreset = (acc: TestAccountInfo) => {
    setEmail(acc.email);
    setPassword(acc.defaultPassword);
    setFormError(null);
    clearError();
  };

  const getRoleIcon = (roleCode: string) => {
    switch (roleCode) {
      case 'SUPER_ADMIN':
        return <ShieldCheck className="w-4 h-4 text-amber-400" />;
      case 'SCHOOL_ADMIN':
        return <Building2 className="w-4 h-4 text-indigo-400" />;
      case 'CLASS_TEACHER':
        return <BookOpen className="w-4 h-4 text-emerald-400" />;
      case 'SUBJECT_TEACHER':
        return <GraduationCap className="w-4 h-4 text-sky-400" />;
      case 'PARENT':
        return <Users className="w-4 h-4 text-purple-400" />;
      case 'STUDENT':
        return <UserCheck className="w-4 h-4 text-pink-400" />;
      default:
        return <UserCheck className="w-4 h-4 text-slate-400" />;
    }
  };

  if (isAuthenticated && user) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center justify-between pb-6 border-b border-slate-800">
            <div className="flex items-center gap-4">
              <div className="relative">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName} className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/30" />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xl border border-indigo-500/30">
                    {user.firstName[0]}
                    {user.lastName[0]}
                  </div>
                )}
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white">{user.fullName}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    {user.roleName}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{user.email}</p>
                <p className="text-xs text-slate-500 mt-0.5">{user.schoolName || 'Oakridge International Academy'}</p>
              </div>
            </div>
            <button
              id="auth-logout-btn"
              onClick={() => logout()}
              className="px-4 py-2 text-sm font-medium rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-colors"
            >
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Role Permissions & Scope</p>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-slate-400">Role Code:</span>
                  <span className="font-mono text-indigo-300">{user.roleCode}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-slate-400">Account Status:</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Active & Verified
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">User ID:</span>
                  <span className="font-mono text-slate-400 text-[11px]">{user.id}</span>
                </div>
              </div>
            </div>

            {user.roleCode === 'PARENT' && user.accessibleWards && (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <p className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2">Linked Wards (Parent Portal)</p>
                <div className="space-y-2">
                  {user.accessibleWards.map((w) => (
                    <div key={w.studentId} className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                      <div>
                        <span className="font-medium text-white">{w.firstName} {w.lastName}</span>
                        <span className="text-slate-400 ml-2">({w.grade} - {w.section})</span>
                      </div>
                      <span className="text-[10px] text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                        {w.relationship}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER') && user.assignedClasses && (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">Assigned Class Roster</p>
                <div className="space-y-2">
                  {user.assignedClasses.map((c) => (
                    <div key={c.classId} className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                      <div>
                        <span className="font-medium text-white">{c.className} - {c.sectionName}</span>
                        {c.subjectName && <span className="text-slate-400 ml-2">({c.subjectName})</span>}
                      </div>
                      <span className="text-[10px] text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {c.isClassTeacher ? 'Class Teacher' : 'Subject Teacher'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800 flex items-center justify-between">
            <p className="text-xs text-slate-400">Authenticated via Secure JWT Bearer Token (24h validity)</p>
            {onNavigateToWorkbench && (
              <button
                id="view-auth-workbench-btn"
                onClick={onNavigateToWorkbench}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Open Auth & Security Workbench
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Column */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" /> PRD Section 14 Authentication
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Sign In to School Diary</h2>
            <p className="text-sm text-slate-400 mt-1">
              Enter your institutional credentials to access class diaries, attendance records, and circulars.
            </p>
          </div>

          {(formError || error) && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-rose-200">Authentication Failed</p>
                <p className="mt-0.5">{formError || error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@oakridgeacademy.edu"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
                {onNavigateToForgot && (
                  <button
                    type="button"
                    onClick={onNavigateToForgot}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500/20"
                />
                Remember this session for 30 days
              </label>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting || isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Credentials...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Don't have an institutional profile?</span>
            {onNavigateToRegister && (
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
              >
                Register New User
              </button>
            )}
          </div>
        </div>



        {/* Right Column: Role-Specific Sign-Up */}
        <div className="lg:col-span-5 space-y-6">
          {/* Role-Specific Sign-Up Cards (Before Login) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" /> Role-Specific Sign-Up
              </h3>
              <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Pre-Login</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Register a new account tailored to a specific institutional role before signing in:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { code: 'STUDENT', label: 'Student', icon: <UserCheck className="w-3.5 h-3.5 text-pink-400" /> },
                { code: 'PARENT', label: 'Parent', icon: <Users className="w-3.5 h-3.5 text-purple-400" /> },
                { code: 'CLASS_TEACHER', label: 'Class Teacher', icon: <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> },
                { code: 'SUBJECT_TEACHER', label: 'Subject Teacher', icon: <GraduationCap className="w-3.5 h-3.5 text-sky-400" /> },
                { code: 'SCHOOL_ADMIN', label: 'School Admin', icon: <Building2 className="w-3.5 h-3.5 text-indigo-400" /> },
                { code: 'SUPER_ADMIN', label: 'Super Admin', icon: <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> },
              ].map((role) => (
                <button
                  key={role.code}
                  type="button"
                  onClick={() => {
                    if (onNavigateToRegisterRole) {
                      onNavigateToRegisterRole(role.code);
                    } else {
                      onNavigateToRegister?.();
                    }
                  }}
                  className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-600/10 text-left transition flex items-center gap-2 group"
                >
                  <div className="p-1 rounded bg-slate-900 border border-slate-800 group-hover:border-indigo-500/40">
                    {role.icon}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white group-hover:text-indigo-300">{role.label}</p>
                    <p className="text-[9px] text-slate-400">Sign Up</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
