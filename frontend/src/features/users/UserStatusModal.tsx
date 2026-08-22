/**
 * @file User Activation & Deactivation Modal (Soft Delete Pattern)
 * @module @school-diary/frontend/features/users/UserStatusModal
 * @description Dialog implementing PRD Section 72 (Soft Delete Pattern) and Section 15 with session invalidation alerts.
 */

import React, { useState } from 'react';
import {
  X,
  UserX,
  UserCheck,
  AlertTriangle,
  ShieldAlert,
  Info,
} from 'lucide-react';
import { UserSummary } from '../../types/user.js';

interface UserStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSummary | null;
  onConfirm: (userId: string, isActive: boolean, reason?: string) => Promise<void>;
}

export const UserStatusModal: React.FC<UserStatusModalProps> = ({
  isOpen,
  onClose,
  user,
  onConfirm,
}) => {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const targetState = !user.isActive; // Toggle

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await onConfirm(user.id, targetState, reason || undefined);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update account status');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        id="user-status-modal"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div
          className={`p-5 border-b border-slate-100 flex items-center justify-between ${
            targetState ? 'bg-emerald-50/70' : 'bg-rose-50/70'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                targetState ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
              }`}
            >
              {targetState ? <UserCheck className="w-5 h-5" /> : <UserX className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {targetState ? 'Re-activate Account' : 'Deactivate User Account'}
              </h2>
              <p className="text-xs text-slate-500">
                {user.fullName} ({user.roleName})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!targetState ? (
            /* Deactivation Notice (PRD Section 72) */
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Soft Delete Pattern (PRD Section 72)</p>
                  <p className="text-amber-800">
                    Deactivating this account preserves all historical academic and attendance records while
                    immediately invalidating active sessions and locking out further logins.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deactivation Reason (Optional audit log note)
                </label>
                <input
                  id="deactivation-reason-input"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Student transferred, faculty resignation, term sabbatical"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            </div>
          ) : (
            /* Activation Notice */
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-xs text-emerald-900">
              <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                Re-activating this account will permit <strong>{user.fullName}</strong> to authenticate and resume
                access with their current credentials and assigned role.
              </p>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              id="confirm-user-status-btn"
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2 text-xs font-bold text-white rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50 ${
                targetState ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {isSubmitting
                ? 'Processing...'
                : targetState
                ? 'Confirm Account Re-activation'
                : 'Confirm Deactivation (Soft Delete)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
