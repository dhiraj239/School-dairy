/**
 * @file Forgot Password & Reset Token Request Screen
 * @module @school-diary/frontend/pages/forgot-password
 * @description Email submission flow issuing secure password reset tokens (PRD Section 14).
 */

import React, { useState } from 'react';
import {
  KeyRound,
  Mail,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { authApiClient } from '../services/authService.js';

interface ForgotPasswordPageProps {
  onNavigateToLogin?: () => void;
  onNavigateToReset?: (token: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onNavigateToLogin,
  onNavigateToReset,
}) => {
  const [email, setEmail] = useState('admin@oakridgeacademy.edu');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [issuedToken, setIssuedToken] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedbackMessage(null);
    setIssuedToken(null);

    if (!email.trim()) {
      setErrorMsg('Please enter your registered institutional email.');
      return;
    }

    setIsSubmitting(true);
    const res = await authApiClient.forgotPassword(email.trim());
    setIsSubmitting(false);

    if (res.success && res.data) {
      setFeedbackMessage(res.data.message || res.message);
      if (res.data.previewToken) {
        setIssuedToken(res.data.previewToken);
      }
    } else {
      setErrorMsg(res.error?.message || res.message || 'Failed to request reset token.');
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between mb-6">
          {onNavigateToLogin && (
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </button>
          )}
          <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
            PRD Section 14 Reset Flow
          </span>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Reset Account Password</h2>
            <p className="text-xs text-slate-400">Receive a secure single-use recovery token</p>
          </div>
        </div>

        <p className="text-sm text-slate-400 mb-6">
          Enter your registered institutional email address. We will generate a time-limited (1-hour validity) security token to restore account access.
        </p>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-rose-200">Request Error</p>
              <p className="mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {feedbackMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-emerald-200">Recovery Instructions Generated</p>
                <p className="mt-0.5">{feedbackMessage}</p>
              </div>
            </div>

            {issuedToken && (
              <div className="p-3 bg-slate-950/80 rounded-xl border border-emerald-500/20 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-mono">Issued Token (Simulated Dispatch):</span>
                  <span className="text-emerald-400 font-semibold">Valid for 60 mins</span>
                </div>
                <div className="p-2 bg-slate-900 rounded font-mono text-[11px] text-emerald-300 break-all select-all border border-slate-800">
                  {issuedToken}
                </div>
                {onNavigateToReset && (
                  <button
                    type="button"
                    onClick={() => onNavigateToReset(issuedToken)}
                    className="w-full mt-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    Proceed to Reset Form with Token <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Registered Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="forgot-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@oakridgeacademy.edu"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            id="forgot-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4" /> Request Password Reset Token
          </button>
        </form>
      </div>
    </div>
  );
};
