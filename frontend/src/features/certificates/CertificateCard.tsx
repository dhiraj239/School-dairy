/**
 * @file Certificate Card Component
 * @module @school-diary/frontend/features/certificates/CertificateCard
 * @description Card presentation for student certificates with verification seal, file download, and official details.
 */

import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  Calendar,
  User,
  Download,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Trash2,
  Edit,
  Eye,
  Sparkles,
  Trophy,
  GraduationCap,
  Paperclip,
} from 'lucide-react';
import { Certificate, certificateService } from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';

interface CertificateCardProps {
  certificate: Certificate;
  onViewDetails: (cert: Certificate) => void;
  onEdit?: (cert: Certificate) => void;
  onDelete?: (cert: Certificate) => void;
  isAdmin?: boolean;
}

export default function CertificateCard({
  certificate,
  onViewDetails,
  onEdit,
  onDelete,
  isAdmin = false,
}: CertificateCardProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [copiedCode, setCopiedCode] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const typeMeta = certificateService.getTypeMeta(certificate.type);
  const statusBadge = certificateService.getStatusBadge(certificate.status);

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(certificate.verificationCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsDownloading(true);
      if (certificate.attachment) {
        const access = await certificateService.downloadAttachment(certificate.id);
        // Create simulation download or link
        const link = document.createElement('a');
        link.href = access.downloadUrl;
        link.download = certificate.attachment.originalName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Trigger view details for print/download
        onViewDetails(certificate);
      }
    } catch (err: any) {
      alert(err.message || 'Download failed');
    } finally {
      setIsDownloading(false);
    }
  };

  const getTypeIcon = () => {
    switch (certificate.type) {
      case 'ACADEMIC_EXCELLENCE':
        return <GraduationCap className="w-5 h-5 text-purple-400" />;
      case 'SPORTS_EXCELLENCE':
        return <Trophy className="w-5 h-5 text-orange-400" />;
      case 'CHARACTER_CERTIFICATE':
        return <ShieldCheck className="w-5 h-5 text-indigo-400" />;
      case 'TRANSFER_CERTIFICATE':
        return <FileText className="w-5 h-5 text-amber-400" />;
      case 'PARTICIPATION_CERTIFICATE':
        return <Sparkles className="w-5 h-5 text-blue-400" />;
      default:
        return <Award className="w-5 h-5 text-emerald-400" />;
    }
  };

  return (
    <div
      id={`cert-card-${certificate.id}`}
      onClick={() => onViewDetails(certificate)}
      className={`group relative rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between ${
        modeConfig.isDark
          ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:shadow-lg hover:shadow-slate-950/50'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
      }`}
    >
      {/* Top Header Strip */}
      <div className="p-5 pb-4 border-b border-inherit">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`p-2 rounded-lg border ${
                modeConfig.isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              {getTypeIcon()}
            </div>
            <div className="min-w-0">
              <span
                className={`inline-block text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded border ${typeMeta.badgeClass}`}
              >
                {typeMeta.label}
              </span>
              <h3
                className={`text-sm sm:text-base font-bold mt-1 line-clamp-1 group-hover:${accentConfig.textPrimaryClass} transition-colors`}
              >
                {certificate.title}
              </h3>
            </div>
          </div>

          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium border shrink-0 ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
          >
            {statusBadge.label}
          </span>
        </div>

        <p
          className={`text-xs line-clamp-2 mt-1.5 leading-relaxed ${
            modeConfig.isDark ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          {certificate.description}
        </p>
      </div>

      {/* Details Body */}
      <div className="p-5 py-4 space-y-2.5 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 text-slate-400">
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-300 truncate">{certificate.studentName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 justify-end">
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-800/60 text-slate-300 border border-slate-700/60">
              {certificate.admissionNumber}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Issued: <span className="text-slate-300 font-medium">{certificate.issueDate}</span></span>
          </div>
          <div className="text-right truncate">
            <span>Class: <span className="text-slate-300 font-medium">{certificate.className} {certificate.sectionName ? `(${certificate.sectionName})` : ''}</span></span>
          </div>
        </div>

        {/* Verification Code Box */}
        <div
          className={`mt-2 p-2 rounded-lg border flex items-center justify-between gap-2 ${
            modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="min-w-0">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Verification Code</div>
            <div className="font-mono text-xs font-bold tracking-wider text-emerald-400 truncate">
              {certificate.verificationCode}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            title="Copy verification code"
            className={`p-1.5 rounded text-xs transition border flex items-center gap-1 shrink-0 ${
              copiedCode
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Attachment Pill (if any) */}
        {certificate.attachment && (
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span className="flex items-center gap-1 truncate max-w-[200px]">
              <Paperclip className="w-3 h-3 text-slate-400" />
              <span className="truncate">{certificate.attachment.originalName}</span>
            </span>
            <span className="text-emerald-400 text-[10px] font-medium">Verified Attachment</span>
          </div>
        )}
      </div>

      {/* Bottom Action Footer */}
      <div
        className={`p-4 pt-3 border-t flex items-center justify-between gap-2 ${
          modeConfig.isDark ? 'border-slate-800/80 bg-slate-950/30' : 'border-slate-200 bg-slate-50/50'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            id={`btn-view-${certificate.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(certificate);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${accentConfig.btnPrimaryClass} text-white hover:opacity-90`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Official View</span>
          </button>

          <button
            type="button"
            id={`btn-download-${certificate.id}`}
            onClick={handleDownload}
            disabled={isDownloading}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 transition ${
              modeConfig.isDark
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>{certificate.attachment ? 'File' : 'Print'}</span>
          </button>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                id={`btn-edit-${certificate.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(certificate);
                }}
                title="Edit Certificate Details"
                className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
            )}

            {onDelete && !certificate.isDeleted && (
              <button
                type="button"
                id={`btn-delete-${certificate.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(certificate);
                }}
                title="Revoke / Delete Certificate"
                className="p-1.5 rounded text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
