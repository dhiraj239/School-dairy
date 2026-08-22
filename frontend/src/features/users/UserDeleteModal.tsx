/**
 * @file User Deletion & Historical Integrity Guard Modal
 * @module @school-diary/frontend/features/users/UserDeleteModal
 * @description Demonstrates and enforces PRD Section 45 (Data Integrity) & Section 72 (Data Archival) with HTTP 409 conflict detection and 1-click soft-delete fallback.
 */

import React, { useState } from 'react';
import {
  X,
  Trash2,
  AlertTriangle,
  Database,
  ShieldCheck,
  UserX,
  CheckCircle2,
} from 'lucide-react';
import { UserSummary } from '../../types/user.js';
import { userService } from '../../services/userService.js';

interface UserDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSummary | null;
  onDeactivateFallback: (user: UserSummary) => void;
  onDeleteSuccess: (message: string) => void;
}

export const UserDeleteModal: React.FC<UserDeleteModalProps> = ({
  isOpen,
  onClose,
  user,
  onDeactivateFallback,
  onDeleteSuccess,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [conflictError, setConflictError] = useState<{
    message: string;
    totalRecords?: number;
    breakdown?: any;
  } | null>(null);

  if (!isOpen || !user) return null;

  const handleDelete = async () => {
    setConflictError(null);
    setIsDeleting(true);

    try {
      const result = await userService.deleteUser(user.id);
      onDeleteSuccess(result.message);
      onClose();
    } catch (err: any) {
      if (err.statusCode === 409 || err.code === 'CANNOT_DELETE_HISTORICAL_RECORDS') {
        setConflictError({
          message: err.message,
          totalRecords: err.details?.totalRecords || user.historicalRecordCount,
          breakdown: err.details?.breakdown,
        });
      } else {
        setConflictError({
          message: err.message || 'An unexpected error occurred while deleting user.',
        });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    setConflictError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        id="user-delete-modal"
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-rose-50/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Delete User Account</h2>
              <p className="text-xs text-slate-500">
                {user.fullName} ({user.roleName})
              </p>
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

        {/* Content */}
        <div className="p-6 space-y-4">
          {conflictError ? (
            /* HTTP 409 Conflict View (PRD Section 45 & 72) */
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-rose-900">
                    HTTP 409 Conflict: Historical Records Guard Triggered
                  </p>
                  <p className="text-rose-700 leading-relaxed">{conflictError.message}</p>
                </div>
              </div>

              {conflictError.totalRecords !== undefined && conflictError.totalRecords > 0 && (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-indigo-600" />
                      Associated Academic Records
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px]">
                      {conflictError.totalRecords} Active Records
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-normal">
                    Permanent deletion is strictly blocked to maintain auditing, grading, and attendance compliance.
                    Institutions must use <strong>Soft Delete (Deactivation)</strong> to retire accounts safely.
                  </p>
                </div>
              )}

              {/* Resolution Action */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Close Dialog
                </button>
                <button
                  id="deactivate-fallback-btn"
                  type="button"
                  onClick={() => {
                    handleClose();
                    onDeactivateFallback(user);
                  }}
                  className="w-full sm:w-auto px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <UserX className="w-4 h-4" />
                  <span>Deactivate Account Instead (Recommended)</span>
                </button>
              </div>
            </div>
          ) : (
            /* Standard Pre-Delete Confirmation */
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to attempt deleting account <strong>{user.fullName}</strong> ({user.email})?
              </p>

              {user.hasHistoricalRecords ? (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                  <Database className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Historical Records Detected</p>
                    <p className="text-amber-800 text-[11px] mt-0.5">
                      This user is linked to {user.historicalRecordCount} historical records. Deletion will be rejected
                      by data integrity rules with HTTP 409.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">Zero Historical Dependencies</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    This account has 0 historical records and can be safely purged.
                  </p>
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
                  id="confirm-delete-user-btn"
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDelete}
                  className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isDeleting ? 'Verifying...' : 'Attempt Deletion'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
