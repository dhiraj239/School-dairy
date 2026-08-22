/**
 * @file User Creation & Edit Form Modal
 * @module @school-diary/frontend/components/UserForm
 * @description Standardized user form with role selector, auto-generated temporary password toggle, and live validation (PRD Section 15 & 74).
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Shield,
  Building,
  Key,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { UserSummary, SchoolRecord, CreateUserPayload, UpdateUserPayload } from '../types/user.js';
import { UserRoleCode } from '../types/auth.js';

interface UserFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: CreateUserPayload | UpdateUserPayload, isEdit: boolean) => Promise<void>;
  initialUser?: UserSummary | null;
  schools: SchoolRecord[];
  currentRole?: string;
}

const ROLES: Array<{ code: UserRoleCode; name: string; description: string; color: string }> = [
  { code: 'SCHOOL_ADMIN', name: 'School Admin / Principal', description: 'Institutional administration and staff oversight', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { code: 'CLASS_TEACHER', name: 'Class Teacher', description: 'Roll-call attendance, daily diary, student management', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { code: 'SUBJECT_TEACHER', name: 'Subject Teacher', description: 'Coursework, subject diary logs, homework assignments', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  { code: 'STUDENT', name: 'Student Pupil', description: 'Attending student with homework and attendance tracking', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { code: 'PARENT', name: 'Parent / Guardian', description: 'Student guardian with linked ward tracking and leave requests', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { code: 'SUPER_ADMIN', name: 'Super Administrator', description: 'Platform-level global governance and multi-school management', color: 'bg-rose-50 text-rose-700 border-rose-200' },
];

export const UserForm: React.FC<UserFormProps> = ({
  isOpen,
  onClose,
  onSave,
  initialUser,
  schools,
  currentRole,
}) => {
  const isEdit = !!initialUser;

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    roleCode: 'CLASS_TEACHER' as UserRoleCode,
    schoolId: 'sch-oakridge-001',
    password: '',
    autoGeneratePassword: true,
    isActive: true,
    avatarUrl: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (initialUser) {
      setFormData({
        firstName: initialUser.firstName,
        lastName: initialUser.lastName,
        email: initialUser.email,
        phoneNumber: initialUser.phoneNumber || '',
        roleCode: initialUser.roleCode,
        schoolId: initialUser.schoolId,
        password: '',
        autoGeneratePassword: false,
        isActive: initialUser.isActive,
        avatarUrl: initialUser.avatarUrl || '',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        roleCode: 'CLASS_TEACHER',
        schoolId: schools.length > 0 ? schools[0].id : 'sch-oakridge-001',
        password: '',
        autoGeneratePassword: true,
        isActive: true,
        avatarUrl: '',
      });
    }
    setErrors({});
    setServerError(null);
  }, [initialUser, schools, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.firstName.trim()) errs.firstName = 'First name is required';
    if (!formData.lastName.trim()) errs.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!isEdit && !formData.autoGeneratePassword && (!formData.password || formData.password.length < 8)) {
      errs.password = 'Password must be at least 8 characters long';
    }

    if (!formData.schoolId) errs.schoolId = 'School selection is required';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await onSave(
          {
            firstName: formData.firstName,
            lastName: formData.lastName,
            phoneNumber: formData.phoneNumber,
            roleCode: formData.roleCode,
            schoolId: formData.schoolId,
            isActive: formData.isActive,
            avatarUrl: formData.avatarUrl,
          },
          true
        );
      } else {
        await onSave(
          {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            roleCode: formData.roleCode,
            schoolId: formData.schoolId,
            password: formData.password || undefined,
            autoGeneratePassword: formData.autoGeneratePassword,
            isActive: formData.isActive,
            avatarUrl: formData.avatarUrl,
          },
          false
        );
      }
      onClose();
    } catch (err: any) {
      setServerError(err.message || 'An error occurred while saving the user');
      if (err.details) {
        setErrors(err.details);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div
        id="user-form-modal"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEdit ? `Edit User: ${initialUser?.fullName}` : 'Create New User Account'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEdit
                  ? 'Update profile details, role, and institutional affiliation'
                  : 'Provision account with role assignments and temporary credentials'}
              </p>
            </div>
          </div>
          <button
            id="close-user-form-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div className="mx-6 mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Action Failed</p>
              <p className="text-rose-700 text-xs mt-0.5">{serverError}</p>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                First Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="user-form-firstname"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="e.g. Ramesh"
                  className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border ${
                    errors.firstName ? 'border-rose-300 bg-rose-50/50' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500`}
                />
              </div>
              {errors.firstName && <p className="text-rose-600 text-xs mt-1">{errors.firstName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Last Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="user-form-lastname"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="e.g. Gupta"
                  className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border ${
                    errors.lastName ? 'border-rose-300 bg-rose-50/50' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500`}
                />
              </div>
              {errors.lastName && <p className="text-rose-600 text-xs mt-1">{errors.lastName}</p>}
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="user-form-email"
                  type="email"
                  disabled={isEdit}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. ramesh.gupta@oakridge.edu"
                  className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border ${
                    errors.email ? 'border-rose-300 bg-rose-50/50' : 'border-slate-300'
                  } ${isEdit ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''} focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500`}
                />
              </div>
              {errors.email && <p className="text-rose-600 text-xs mt-1">{errors.email}</p>}
              {isEdit && <p className="text-slate-400 text-[11px] mt-1">Email is the immutable account identifier</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="user-form-phone"
                  type="text"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="e.g. +91-98765-43210"
                  className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border ${
                    errors.phoneNumber ? 'border-rose-300 bg-rose-50/50' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500`}
                />
              </div>
              {errors.phoneNumber && <p className="text-rose-600 text-xs mt-1">{errors.phoneNumber}</p>}
            </div>
          </div>

          {/* School Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              School Institution <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                id="user-form-school"
                disabled={isEdit && currentRole !== 'SUPER_ADMIN'}
                value={formData.schoolId}
                onChange={(e) => setFormData({ ...formData, schoolId: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {schools.map((sch) => (
                  <option key={sch.id} value={sch.id}>
                    {sch.name} ({sch.code}) - {sch.city}
                  </option>
                ))}
              </select>
            </div>
            {errors.schoolId && <p className="text-rose-600 text-xs mt-1">{errors.schoolId}</p>}
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Assigned Role <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROLES.filter((r) => r.code !== 'SUPER_ADMIN' || currentRole === 'SUPER_ADMIN').map((role) => {
                const isSelected = formData.roleCode === role.code;
                return (
                  <button
                    id={`role-opt-${role.code.toLowerCase()}`}
                    type="button"
                    key={role.code}
                    onClick={() => setFormData({ ...formData, roleCode: role.code })}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mt-0.5 flex items-center justify-center border ${
                        isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{role.name}</p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{role.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.roleCode && <p className="text-rose-600 text-xs mt-1">{errors.roleCode}</p>}
          </div>

          {/* Password for New User */}
          {!isEdit && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-800">Initial Password Configuration</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    id="user-form-auto-password"
                    type="checkbox"
                    checked={formData.autoGeneratePassword}
                    onChange={(e) => setFormData({ ...formData, autoGeneratePassword: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-600 flex items-center gap-1 font-medium">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Auto-generate secure password
                  </span>
                </label>
              </div>

              {!formData.autoGeneratePassword && (
                <div>
                  <input
                    id="user-form-password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter strong password (min 8 chars)"
                    className={`w-full px-3 py-2 text-sm rounded-lg border ${
                      errors.password ? 'border-rose-300 bg-rose-50/50' : 'border-slate-300'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500`}
                  />
                  {errors.password && <p className="text-rose-600 text-xs mt-1">{errors.password}</p>}
                </div>
              )}
            </div>
          )}

          {/* Account Status Switcher (for Edit) */}
          {isEdit && (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50">
              <div>
                <p className="text-xs font-bold text-slate-900">Account Active Status</p>
                <p className="text-[11px] text-slate-500">
                  {formData.isActive
                    ? 'User can authenticate and access authorized portals'
                    : 'User is locked out and cannot log in (Soft Delete)'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="user-form-active-toggle"
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              id="user-form-cancel-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              id="user-form-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Saving...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEdit ? 'Update Account' : 'Create User'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
