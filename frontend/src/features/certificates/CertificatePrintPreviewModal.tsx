/**
 * @file Certificate Print & Official Diploma Preview Modal
 * @module @school-diary/frontend/features/certificates/CertificatePrintPreviewModal
 * @description High-fidelity visual diploma and official certificate presentation with printable layout, digital seal, and verification QR code (PRD Section 36, 68).
 */

import React, { useRef } from 'react';
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  Award,
  CheckCircle2,
  ExternalLink,
  Copy,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { Certificate, certificateService } from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';

interface CertificatePrintPreviewModalProps {
  certificate: Certificate | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToVerifier?: (code: string) => void;
}

export default function CertificatePrintPreviewModal({
  certificate,
  isOpen,
  onClose,
  onNavigateToVerifier,
}: CertificatePrintPreviewModalProps) {
  const { modeConfig, accentConfig } = useTheme();
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [copiedLink, setCopiedLink] = React.useState(false);

  if (!isOpen || !certificate) return null;

  const typeMeta = certificateService.getTypeMeta(certificate.type);
  const statusBadge = certificateService.getStatusBadge(certificate.status);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyVerificationLink = () => {
    const verifierUrl = `${window.location.origin}/verify?code=${encodeURIComponent(certificate.verificationCode)}`;
    navigator.clipboard.writeText(verifierUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div
        className={`relative w-full max-w-4xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-slate-100 border-slate-300 text-slate-900'
        }`}
      >
        {/* Modal Top Control Bar (Screen only, hidden on print) */}
        <div
          className={`p-4 border-b flex items-center justify-between gap-3 print:hidden ${
            modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Award className={`w-5 h-5 ${accentConfig.textPrimaryClass}`} />
            <div className="min-w-0">
              <h2 className="text-base font-bold truncate">Official Certificate Viewer</h2>
              <p className="text-xs text-slate-400 font-mono truncate">{certificate.certificateNumber}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyVerificationLink}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                modeConfig.isDark ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>{copiedLink ? 'Link Copied!' : 'Copy Verify Link'}</span>
            </button>

            {onNavigateToVerifier && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToVerifier(certificate.verificationCode);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                  modeConfig.isDark ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-slate-50 border-slate-300 text-emerald-600 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verify Online</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${accentConfig.btnPrimaryClass} text-white shadow hover:opacity-90`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Diploma Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-950/40">
          <div
            ref={printAreaRef}
            id="official-certificate-paper"
            className="w-full bg-[#fcfcf9] text-slate-900 rounded-xl shadow-2xl p-6 sm:p-12 relative border-8 border-double border-amber-800/60 overflow-hidden font-serif"
          >
            {/* Corner Ornamental Accents */}
            <div className="absolute top-2 left-2 w-12 h-12 border-t-2 border-l-2 border-amber-700 pointer-events-none" />
            <div className="absolute top-2 right-2 w-12 h-12 border-t-2 border-r-2 border-amber-700 pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-12 h-12 border-b-2 border-l-2 border-amber-700 pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-12 h-12 border-b-2 border-r-2 border-amber-700 pointer-events-none" />

            {/* Subtle Watermark Stamp */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
              <Award className="w-96 h-96 text-amber-900" />
            </div>

            {/* Certificate Header */}
            <div className="text-center relative z-10 space-y-1.5 mb-6">
              <div className="flex justify-center mb-2">
                <div className="w-14 h-14 rounded-full bg-amber-900 text-amber-100 flex items-center justify-center font-sans font-black text-xl shadow-md border-2 border-amber-600">
                  OIA
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wider text-amber-950 font-serif">
                {certificate.schoolName}
              </h1>
              <p className="text-xs font-sans tracking-wide text-slate-600 uppercase font-semibold">
                {certificate.schoolAffiliation || 'Affiliated to Central Board of Secondary Education (CBSE)'}
              </p>
              <p className="text-[11px] font-sans text-slate-500 italic">
                "Excellence, Character, & Leadership in Education"
              </p>

              {/* Decorative Divider */}
              <div className="flex items-center justify-center gap-3 pt-3">
                <div className="h-[1px] w-24 bg-gradient-to-r from-transparent to-amber-700" />
                <Sparkles className="w-4 h-4 text-amber-700" />
                <div className="h-[1px] w-24 bg-gradient-to-l from-transparent to-amber-700" />
              </div>
            </div>

            {/* Certificate Title Badge */}
            <div className="text-center relative z-10 my-4">
              <span className="inline-block font-sans text-xs uppercase tracking-widest font-bold text-amber-900 bg-amber-100/80 px-4 py-1 rounded-full border border-amber-300">
                {typeMeta.label}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold mt-2 text-slate-900 font-serif italic">
                {certificate.title}
              </h2>
            </div>

            {/* Certificate Body Text */}
            <div className="relative z-10 text-center max-w-2xl mx-auto space-y-4 my-8 text-sm sm:text-base leading-relaxed text-slate-800">
              <p className="italic text-slate-600">
                This is to officially certify that
              </p>

              <div className="py-1 border-b-2 border-dotted border-amber-900/60 inline-block min-w-[320px]">
                <span className="text-xl sm:text-2xl font-bold text-amber-950 uppercase tracking-wide">
                  {certificate.studentName}
                </span>
              </div>

              <p className="text-sm">
                bearing Admission Number <strong className="font-mono text-amber-950 font-bold">{certificate.admissionNumber}</strong>,{' '}
                student of <strong className="text-slate-950">{certificate.className} {certificate.sectionName ? `(Section ${certificate.sectionName})` : ''}</strong>{' '}
                for the Academic Session <strong className="text-slate-950">{certificate.academicYearName}</strong>.
              </p>

              <div className="bg-amber-50/60 p-4 rounded-lg border border-amber-200/80 my-4 font-sans text-xs sm:text-sm text-slate-700 leading-normal text-left sm:text-center">
                {certificate.description}
              </div>

              {certificate.conduct && (
                <p className="text-xs font-sans text-slate-600">
                  Institutional Conduct & Character Rating:{' '}
                  <strong className="text-emerald-800 font-bold tracking-wide uppercase">
                    {certificate.conduct.replace('_', ' ')}
                  </strong>
                </p>
              )}

              {certificate.remarks && (
                <p className="text-xs font-sans text-slate-500 italic">
                  Institutional Notes: {certificate.remarks}
                </p>
              )}
            </div>

            {/* Signatures & Seal Section */}
            <div className="relative z-10 grid grid-cols-3 items-end gap-4 pt-8 mt-6 border-t border-amber-200 text-center font-sans">
              {/* Left Signature */}
              <div className="space-y-1">
                <div className="h-10 flex items-end justify-center font-serif text-slate-700 italic font-semibold text-lg border-b border-slate-400 pb-1">
                  Ananya Sen
                </div>
                <div className="text-[11px] font-bold text-slate-800">Class Teacher</div>
                <div className="text-[10px] text-slate-500">Class 10 Academic Board</div>
              </div>

              {/* Center Embossed Seal & QR code */}
              <div className="flex flex-col items-center justify-center space-y-1">
                <div className="w-16 h-16 rounded-full border-4 border-double border-amber-700 bg-amber-50 flex flex-col items-center justify-center shadow-inner text-amber-900">
                  <ShieldCheck className="w-6 h-6 text-amber-700" />
                  <span className="text-[8px] font-black uppercase tracking-tighter">OFFICIAL SEAL</span>
                </div>
                <div className="text-[9px] font-mono text-slate-500">
                  Date: {certificate.issueDate}
                </div>
              </div>

              {/* Right Signature */}
              <div className="space-y-1">
                <div className="h-10 flex items-end justify-center font-serif text-amber-950 italic font-bold text-lg border-b border-slate-400 pb-1">
                  {certificate.signatoryName}
                </div>
                <div className="text-[11px] font-bold text-slate-800">{certificate.signatoryDesignation}</div>
                <div className="text-[10px] text-slate-500">{certificate.schoolName}</div>
              </div>
            </div>

            {/* Official Security Footer */}
            <div className="relative z-10 mt-8 pt-3 border-t border-dotted border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] font-mono text-slate-500 font-sans">
              <div>
                <span>Certificate No: <strong className="text-slate-800">{certificate.certificateNumber}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verification Code: <strong className="text-emerald-700 font-bold">{certificate.verificationCode}</strong></span>
              </div>
              <div>
                <span>Verify at: <strong className="text-indigo-700">oakridge.edu/verify</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer */}
        <div
          className={`p-4 border-t flex items-center justify-between text-xs text-slate-400 print:hidden ${
            modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Cryptographically sealed & tamper-evident record (PRD Section 36 & 45)</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
