/**
 * @file Certificate Verification Portal
 * @module @school-diary/frontend/features/certificates/CertificateVerificationView
 * @description Public & institutional credential verification interface with cryptographic validation and tamper evidence (PRD Section 36, 85).
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  Calendar,
  Building2,
  User,
  Fingerprint,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { CertificateVerificationResult, certificateService } from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';

interface CertificateVerificationViewProps {
  initialCode?: string;
}

export default function CertificateVerificationView({ initialCode = '' }: CertificateVerificationViewProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CertificateVerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      handleVerify(initialCode);
    }
  }, [initialCode]);

  const handleVerify = async (codeToVerify: string) => {
    const query = codeToVerify.trim();
    if (!query) {
      setError('Please enter a valid certificate verification code or certificate number.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSearched(true);
      const res = await certificateService.verifyCertificate(query);
      setResult(res);
    } catch (err: any) {
      setResult(null);
      setError(
        err.message ||
          'Certificate record not found or has been revoked. Please check the code and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const sampleCodes = [
    { label: 'Academic Excellence (Aarav)', code: 'OAK-VRF-9821-X7K4' },
    { label: 'Transfer Certificate (TC)', code: 'OAK-VRF-1123-Z8V7' },
    { label: 'Character Certificate (Diya)', code: 'OAK-VRF-3381-Q8W1' },
    { label: 'Sports Excellence (MVP)', code: 'OAK-VRF-4419-M9P2' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2">
      {/* Hero Header */}
      <div
        className={`p-6 sm:p-8 rounded-2xl border relative overflow-hidden text-center shadow-lg ${
          modeConfig.isDark
            ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-slate-800'
            : 'bg-gradient-to-b from-white via-slate-50 to-slate-100 border-slate-200'
        }`}
      >
        <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-3 shadow-inner">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
          Public Certificate Verification Portal
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mt-2 leading-relaxed">
          Verify the authenticity, integrity, and issuing status of official academic certificates, migration transfer documents, and student credentials.
        </p>

        {/* Search Bar Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerify(code);
          }}
          className="mt-6 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="input-verification-search"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Verification Code (e.g. OAK-VRF-9821-X7K4) or Cert No..."
              className={`w-full text-xs sm:text-sm font-mono rounded-xl pl-10 pr-4 py-3 border focus:outline-none focus:ring-2 uppercase ${
                modeConfig.isDark
                  ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/50'
                  : 'bg-white border-slate-300 text-slate-800 focus:ring-emerald-500/50'
              }`}
            />
          </div>

          <button
            type="submit"
            id="btn-verify-submit"
            disabled={loading}
            className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition ${accentConfig.btnPrimaryClass} text-white shadow-md hover:opacity-90 disabled:opacity-50 shrink-0`}
          >
            {loading ? (
              <span>Verifying...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Verify Credential</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Sample Search Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-500 text-[11px]">Quick Samples:</span>
          {sampleCodes.map((s) => (
            <button
              key={s.code}
              type="button"
              onClick={() => {
                setCode(s.code);
                handleVerify(s.code);
              }}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono transition ${
                modeConfig.isDark
                  ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-500/50 hover:text-emerald-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verification Results Display */}
      {searched && !loading && result && (
        <div
          id="verification-result-card"
          className={`p-6 sm:p-8 rounded-2xl border shadow-xl relative overflow-hidden transition-all animate-fadeIn ${
            modeConfig.isDark ? 'bg-slate-900 border-emerald-500/40' : 'bg-white border-emerald-500/40'
          }`}
        >
          {/* Top Authentic Banner */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 pb-6 border-b border-inherit">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    Officially Authentic & Valid
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold mt-1 text-slate-100">
                  {result.title}
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Cert No: <strong className="text-slate-200">{result.certificateNumber}</strong>
                </p>
              </div>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                Verification Timestamp
              </span>
              <span className="text-xs font-mono font-medium text-slate-300">
                {new Date(result.verifiedAt).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 text-xs sm:text-sm">
            <div
              className={`p-4 rounded-xl border ${
                modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Student Recipient</span>
              </div>
              <p className="text-base font-bold text-slate-100">{result.studentName}</p>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                Admission No: <strong className="text-slate-300">{result.admissionNumber}</strong> · {result.className}
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border ${
                modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Issuing Institution</span>
              </div>
              <p className="text-base font-bold text-slate-100">{result.schoolName}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {result.schoolAffiliation}
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border ${
                modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Award className="w-3.5 h-3.5 text-slate-400" />
                <span>Certificate Type & Issue Date</span>
              </div>
              <p className="font-semibold text-slate-200">{result.typeName}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Issued on: <strong className="text-slate-300">{result.issueDate}</strong>
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border ${
                modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>Authorized Signatory</span>
              </div>
              <p className="font-semibold text-slate-200">{result.signatoryName}</p>
              <p className="text-xs text-slate-400 mt-0.5">{result.signatoryDesignation}</p>
            </div>
          </div>

          {/* Official Description */}
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed ${
              modeConfig.isDark ? 'bg-slate-950/80 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
              Official Citation & Record Summary
            </span>
            {result.description}
          </div>

          {/* Cryptographic Hash Security Footprint */}
          <div className="mt-6 pt-4 border-t border-inherit flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px] truncate">
              <Fingerprint className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Digital SHA-256 Stamp: <strong className="text-emerald-400">{result.digitalSignatureHash}</strong></span>
            </div>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                setSearched(false);
                setCode('');
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Verify Another Code</span>
            </button>
          </div>
        </div>
      )}

      {/* Error / Not Found State */}
      {searched && !loading && error && (
        <div
          id="verification-error-card"
          className="p-6 sm:p-8 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-center space-y-3 animate-fadeIn"
        >
          <div className="inline-flex p-3 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40">
            <XCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-rose-300">Invalid or Unverified Credential</h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
            {error}
          </p>
          <p className="text-[11px] text-slate-500 font-mono">
            Security Notice: To prevent brute-force enumeration, system returns standardized 404 responses for non-existent and revoked records (PRD Section 48 & 85).
          </p>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setSearched(false);
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            Try Another Code
          </button>
        </div>
      )}

      {/* Security & Verification Guarantee Information */}
      <div
        className={`p-5 rounded-xl border text-xs text-slate-400 space-y-2 ${
          modeConfig.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 text-slate-300 font-semibold">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span>Institutional Verification Guarantees (PRD Sections 36, 45, 88)</span>
        </div>
        <ul className="list-disc pl-5 space-y-1 text-[11px] text-slate-400">
          <li><strong>Rule 3 Authorization:</strong> Individual student records are safeguarded; only verified public summary information is exposed via this cryptographic lookup.</li>
          <li><strong>Rule 7 File Protection:</strong> Sensitive underlying PDF documents are never publicly indexable and require verified token authentication to download.</li>
          <li><strong>Anti-Tampering:</strong> Every certificate includes a unique high-entropy verification code stamped at issuance and logged in the immutable institutional audit system (Section 51).</li>
        </ul>
      </div>
    </div>
  );
}
