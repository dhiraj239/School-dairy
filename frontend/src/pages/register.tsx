/**
 * @file User Registration Screen
 * @module @school-diary/frontend/pages/register
 * @description Institutional account onboarding with role selection and live password complexity enforcement (PRD Section 14, 74).
 */

import React, { useState } from 'react';
import {
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Phone,
  User,
  Sparkles,
  UserCheck,
  Users,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../store/authStore.js';
import { AuthValidator } from '../../../backend/src/modules/auth/validator.js';

interface RegisterPageProps {
  initialRole?: string;
  onNavigateToLogin?: () => void;
  onNavigateToRegisterRole?: (roleCode: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ initialRole, onNavigateToLogin, onNavigateToRegisterRole }) => {
  const { register, isLoading } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [schoolId, setSchoolId] = useState('sch-oakridge-001');
  const [roleCode, setRoleCode] = useState(
    initialRole === 'SUPER_ADMIN' || initialRole === 'SCHOOL_ADMIN' ? 'CLASS_TEACHER' : (initialRole || 'CLASS_TEACHER')
  );
  const [adminNotice, setAdminNotice] = useState<string | null>(
    initialRole === 'SUPER_ADMIN' || initialRole === 'SCHOOL_ADMIN'
      ? 'Administrative roles (School Admin & Super Admin) are preconfigured institutional profiles and cannot be self-registered. Please sign in using the test accounts panel.'
      : null
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [studentAdmissionNo, setStudentAdmissionNo] = useState('');
  const [studentGrade, setStudentGrade] = useState('Grade 10-A');
  const [linkedWardName, setLinkedWardName] = useState('');
  const [guardianRelationship, setGuardianRelationship] = useState('Father');
  const [employeeId, setEmployeeId] = useState('');
  const [teacherDepartment, setTeacherDepartment] = useState('Mathematics & Sciences');
  const [adminVerificationCode, setAdminVerificationCode] = useState('');

  // Live password metrics
  const passwordStrength = AuthValidator.calculatePasswordStrength(password);
  const passwordHasMinLen = password.length >= 8;
  const passwordHasUpper = /[A-Z]/.test(password);
  const passwordHasLower = /[a-z]/.test(password);
  const passwordHasNumber = /[0-9]/.test(password);
  const passwordHasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const validation = AuthValidator.validateRegistration({
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber || undefined,
      schoolId,
      roleCode,
      password,
    });

    if (!validation.isValid) {
      setErrorMsg(validation.errors[0]?.message || 'Please fulfill all registration requirements.');
      return;
    }

    const res = await register({
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber || undefined,
      schoolId,
      roleCode,
      password,
    });

    if (res.success) {
      setSuccessMsg('Account registered successfully! You are now authenticated.');
    } else {
      setErrorMsg(res.error?.message || res.message || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between mb-6">
          {onNavigateToLogin && (
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-[11px] font-mono font-bold uppercase tracking-wider border border-indigo-500/20">
            Oakridge Academy Portal
          </span>
          <span className="text-slate-500 text-xs">•</span>
          <span className="text-xs text-slate-400 font-medium">Academic Year 2026-2027</span>
        </div>

        <h2 className="text-2xl font-bold text-white tracking-tight">Institutional Member Enrollment</h2>
        <p className="text-sm text-slate-400 mt-1 mb-6">
          Register your official school profile to participate in daily academic logs, attendance monitoring, student evaluations, and secure communications.
        </p>

        {adminNotice && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-amber-200">Administrator Role Notice</p>
              <p className="mt-0.5">{adminNotice}</p>
            </div>
            <button
              onClick={() => setAdminNotice(null)}
              className="text-amber-400 hover:text-amber-200 text-xs font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Role Quick-Switch Tabs (Before Login) */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">1. Select Institutional Designation & Activity Role</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { code: 'STUDENT', label: 'Student', icon: <UserCheck className="w-3.5 h-3.5 text-pink-400" /> },
              { code: 'PARENT', label: 'Parent', icon: <Users className="w-3.5 h-3.5 text-purple-400" /> },
              { code: 'CLASS_TEACHER', label: 'Class Teacher', icon: <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> },
              { code: 'SUBJECT_TEACHER', label: 'Subject Teacher', icon: <GraduationCap className="w-3.5 h-3.5 text-sky-400" /> },
            ].map((r) => {
              const isSelected = roleCode === r.code;
              return (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => {
                    setRoleCode(r.code);
                    onNavigateToRegisterRole?.(r.code);
                  }}
                  className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="p-1 rounded bg-slate-900 border border-slate-800 shrink-0">
                    {r.icon}
                  </div>
                  <span className="text-xs font-bold truncate">{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-rose-200">Registration Error</p>
              <p className="mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-emerald-200">Success</p>
              <p className="mt-0.5">{successMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">First Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-firstname-input"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Anjali"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Last Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-lastname-input"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Gupta"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anjali.gupta@oakridgeacademy.edu"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-phone-input"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91-98765-43210"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Affiliated School</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  id="reg-school-select"
                  value={schoolId}
                  onChange={(e) => setSchoolId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="sch-oakridge-001">Oakridge International Academy (Bengaluru)</option>
                  <option value="sch-stmarys-002">St. Mary High School (Bengaluru)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Assigned User Role</label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  id="reg-role-select"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="CLASS_TEACHER">Class Teacher / Coordinator</option>
                  <option value="SUBJECT_TEACHER">Subject Teacher / Educator</option>
                  <option value="PARENT">Parent / Guardian</option>
                  <option value="STUDENT">Enrolled Student</option>
                  <option value="SCHOOL_ADMIN">School Principal / Admin (Restricted)</option>
                  <option value="SUPER_ADMIN">Platform IT Administrator (Restricted)</option>
                </select>
              </div>
              <p className="mt-2 text-[10px] text-slate-500 leading-relaxed italic">
                {roleCode === 'STUDENT' && "✨ You'll be enrolled in our primary academic records system upon registration."}
                {roleCode === 'PARENT' && "✨ You can link your ward's admission profile after your account is activated."}
                {roleCode === 'CLASS_TEACHER' && "✨ You will be assigned as a coordinator for your designated section."}
                {roleCode === 'SUBJECT_TEACHER' && "✨ You will be granted access to the grading and diary modules for your subjects."}
                {(roleCode === 'SUPER_ADMIN' || roleCode === 'SCHOOL_ADMIN') && "⚠️ Note: Administrative accounts require institutional verification before activation."}
              </p>
            </div>
          </div>

          {/* Conditional Role-Specific Fields */}
          {roleCode === 'STUDENT' && (
            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-4">
              <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                <UserCheck className="w-4 h-4" /> Student Enrollment Details
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Student Admission No.</label>
                  <input
                    type="text"
                    value={studentAdmissionNo}
                    onChange={(e) => setStudentAdmissionNo(e.target.value)}
                    placeholder="e.g. ADM-2026-901"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Target Grade & Section</label>
                  <select
                    value={studentGrade}
                    onChange={(e) => setStudentGrade(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Grade 10-A">Grade 10-A (Primary Section)</option>
                    <option value="Grade 9-B">Grade 9-B</option>
                    <option value="Grade 6-B">Grade 6-B (Middle Section)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {roleCode === 'PARENT' && (
            <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-4">
              <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
                <Users className="w-4 h-4" /> Guardian & Ward Linking
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Primary Ward / Child Name</label>
                  <input
                    type="text"
                    value={linkedWardName}
                    onChange={(e) => setLinkedWardName(e.target.value)}
                    placeholder="e.g. Aarav Kumar"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Guardian Relationship</label>
                  <select
                    value={guardianRelationship}
                    onChange={(e) => setGuardianRelationship(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {(roleCode === 'CLASS_TEACHER' || roleCode === 'SUBJECT_TEACHER') && (
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-4">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <BookOpen className="w-4 h-4" /> Educator & Employee Assignment
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Employee / Faculty ID</label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="e.g. TCH-2026-042"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Department / Specialization</label>
                  <input
                    type="text"
                    value={teacherDepartment}
                    onChange={(e) => setTeacherDepartment(e.target.value)}
                    placeholder="e.g. Mathematics & Sciences"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {(roleCode === 'SCHOOL_ADMIN' || roleCode === 'SUPER_ADMIN') && (
            <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-4">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> Institutional Administrative Verification
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Admin Security Passkey / Key</label>
                <input
                  type="password"
                  value={adminVerificationCode}
                  onChange={(e) => setAdminVerificationCode(e.target.value)}
                  placeholder="Enter institutional authorization passkey"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-confirm-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Live Password Complexity Meter */}
          {password && (
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Security Strength:</span>
                <span
                  className={`font-semibold capitalize ${
                    passwordStrength.level === 'strong'
                      ? 'text-emerald-400'
                      : passwordStrength.level === 'good'
                      ? 'text-indigo-400'
                      : passwordStrength.level === 'fair'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {passwordStrength.level} ({passwordStrength.score}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    passwordStrength.level === 'strong'
                      ? 'bg-emerald-500'
                      : passwordStrength.level === 'good'
                      ? 'bg-indigo-500'
                      : passwordStrength.level === 'fair'
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${passwordStrength.score}%` }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                <div className={`flex items-center gap-1.5 ${passwordHasMinLen ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {passwordHasMinLen ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} 8+ Characters
                </div>
                <div className={`flex items-center gap-1.5 ${passwordHasUpper ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {passwordHasUpper ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Uppercase (A-Z)
                </div>
                <div className={`flex items-center gap-1.5 ${passwordHasLower ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {passwordHasLower ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Lowercase (a-z)
                </div>
                <div className={`flex items-center gap-1.5 ${passwordHasNumber ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {passwordHasNumber ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Number (0-9)
                </div>
                <div className={`flex items-center gap-1.5 ${passwordHasSymbol ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {passwordHasSymbol ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Special Symbol
                </div>
                <div className={`flex items-center gap-1.5 ${passwordsMatch ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {passwordsMatch ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Passwords Match
                </div>
              </div>
            </div>
          )}

          <button
            id="reg-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" /> Create Account
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-800 text-center text-xs text-slate-400">
          Already registered with your institution?{' '}
          {onNavigateToLogin && (
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
            >
              Sign In Here
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
