/**
 * @file Admin Password Reset Modal
 * @module @school-diary/frontend/features/users/AdminPasswordResetModal
 * @description Dialog for administrator-initiated password resets with instant temporary password generation and 1-click copy (PRD Section 15).
 */

import React, { useState } from 'react';
import {
  X,
  Key,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { UserSummary } from '../../types/user.js';
import { userService } from '../../services/userService.js';

interface AdminPasswordResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSummary | null;
  onSuccess: (message: string) => void;
}

export const AdminPasswordResetModal: React.FC<AdminPasswordResetModalProps> = ({
  isOpen,
  onClose,
  user,
  onSuccess,
}) => {
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [customPassword, setCustomPassword] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await userService.adminResetPassword(
        user.id,
        autoGenerate,
        !autoGenerate ? customPassword : undefined
      );
      setGeneratedPassword(result.temporaryPassword);
      onSuccess(result.message);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (generatedPassword) {
      navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleClose = () => {
    setGeneratedPassword(null);
    setCustomPassword('');
    setAutoGenerate(true);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        id="admin-reset-pwd-modal"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Reset User Password</h2>
              <p className="text-xs text-slate-500">{user.fullName} ({user.email})</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {generatedPassword ? (
            /* Success View with Generated Password Card */
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900">
                  <p className="font-bold">Password Reset Successful!</p>
                  <p className="text-emerald-700 mt-0.5">
                    All prior active sessions for this account were immediately invalidated.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  New Temporary Credentials
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="generated-password-field"
                    type="text"
                    readOnly
                    value={generatedPassword}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-sm font-bold text-slate-900 text-center select-all"
                  />
                  <button
                    id="copy-password-btn"
                    type="button"
                    onClick={handleCopy}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-xl transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            /* Form View */
            <form onSubmit={handleReset} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                <label className="flex items-center justify-between cursor-pointer font-medium text-slate-800">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Auto-generate secure temporary password
                  </span>
                  <input
                    id="reset-auto-gen-checkbox"
                    type="checkbox"
                    checked={autoGenerate}
                    onChange={(e) => setAutoGenerate(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                  />
                </label>
                <p className="text-[11px] text-slate-400">
                  Generates an 8-character high-entropy password containing letters, digits, and symbols.
                </p>
              </div>

              {!autoGenerate && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Custom New Password
                  </label>
                  <input
                    id="reset-custom-password"
                    type="password"
                    required
                    minLength={8}
                    value={customPassword}
                    onChange={(e) => setCustomPassword(e.target.value)}
                    placeholder="Enter min 8 characters"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="confirm-reset-pwd-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? 'Resetting...' : 'Execute Reset'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
