/**
 * @file Admin Certificates Management View
 * @module @school-diary/frontend/features/certificates/AdminCertificatesView
 * @description Administrative control center for issuing, modifying, auditing, and revoking student certificates (PRD Section 36, 45, 51, 68, 85).
 */

import React, { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Download,
  ShieldCheck,
  History,
  FileText,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
  Lock,
  Paperclip,
  Check,
  Copy,
} from 'lucide-react';
import {
  Certificate,
  CertificateFilterQuery,
  CertificateStats,
  CertificateType,
  CertificateStatus,
  CertificateAuditLog,
  certificateService,
} from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import CertificateCard from './CertificateCard.js';
import CertificateFormModal from './CertificateFormModal.js';
import CertificatePrintPreviewModal from './CertificatePrintPreviewModal.js';

export default function AdminCertificatesView() {
  const { modeConfig, accentConfig } = useTheme();

  // State
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [stats, setStats] = useState<CertificateStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<CertificateType | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<CertificateStatus | 'ALL'>('ALL');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  // Modals & Drawers
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certificate | null>(null);
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);

  // Revocation Modal
  const [certToRevoke, setCertToRevoke] = useState<Certificate | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revoking, setRevoking] = useState(false);

  // Audit Logs Drawer
  const [isAuditDrawerOpen, setIsAuditDrawerOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState<CertificateAuditLog[]>([]);
  const [loadingAudits, setLoadingAudits] = useState(false);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      setError(null);
      const query: CertificateFilterQuery = {
        search: search.trim() || undefined,
        type: selectedType,
        status: selectedStatus,
        includeDeleted,
        limit: 50,
      };
      const res = await certificateService.getCertificates(query);
      setCertificates(res.certificates);
      setStats(res.stats);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch certificates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, [selectedType, selectedStatus, includeDeleted]);

  if (loading && certificates.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCertificates();
  };

  const handleOpenIssueModal = () => {
    setEditingCert(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (cert: Certificate) => {
    setEditingCert(cert);
    setIsFormModalOpen(true);
  };

  const handleRevokeConfirm = async () => {
    if (!certToRevoke) return;
    if (!revokeReason.trim()) {
      alert('A revocation reason is required for compliance audit logging.');
      return;
    }

    try {
      setRevoking(true);
      await certificateService.softDeleteCertificate(certToRevoke.id, revokeReason.trim());
      setCertToRevoke(null);
      setRevokeReason('');
      fetchCertificates();
    } catch (err: any) {
      alert(err.message || 'Failed to revoke certificate');
    } finally {
      setRevoking(false);
    }
  };

  const handleOpenAuditDrawer = async () => {
    setIsAuditDrawerOpen(true);
    try {
      setLoadingAudits(true);
      const logs = await certificateService.getAuditLogs();
      setAuditLogs(logs);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingAudits(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Issued</p>
              <h3 className="text-xl sm:text-2xl font-black mt-1 text-slate-100">{stats.totalIssued}</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Across all student records</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <Award className="w-5 h-5" />
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Active & Valid</p>
              <h3 className="text-xl sm:text-2xl font-black mt-1 text-emerald-400">{stats.activeCount}</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Official Credentials</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Public Verifications</p>
              <h3 className="text-xl sm:text-2xl font-black mt-1 text-indigo-400">{stats.totalVerifications}</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Cryptographic lookups</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Revoked / Archived</p>
              <h3 className="text-xl sm:text-2xl font-black mt-1 text-rose-400">{stats.revokedCount}</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">With audit trails</p>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {/* Action Bar: Search, Filters & Issue Button */}
      <div
        className={`p-4 rounded-xl border flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        {/* Left Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="admin-cert-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, admission no, cert no, or code..."
              className={`w-full text-xs sm:text-sm rounded-xl pl-9 pr-4 py-2 border focus:outline-none focus:ring-2 ${
                modeConfig.isDark
                  ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                  : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
              }`}
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
          >
            Search
          </button>
        </form>

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Certificate Type Filter */}
          <select
            id="filter-admin-cert-type"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            className={`text-xs rounded-xl px-3 py-2 border focus:outline-none ${
              modeConfig.isDark ? 'bg-slate-950 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800'
            }`}
          >
            <option value="ALL">All Types</option>
            <option value="ACHIEVEMENT_CERTIFICATE">Achievement / Merit</option>
            <option value="TRANSFER_CERTIFICATE">Transfer Certificate (TC)</option>
            <option value="CHARACTER_CERTIFICATE">Character Certificate</option>
            <option value="BONAFIDE_CERTIFICATE">Bonafide Certificate</option>
            <option value="SPORTS_EXCELLENCE">Sports Excellence</option>
            <option value="PARTICIPATION_CERTIFICATE">Participation</option>
            <option value="ACADEMIC_EXCELLENCE">Academic Distinction</option>
          </select>

          {/* Status Filter */}
          <select
            id="filter-admin-cert-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className={`text-xs rounded-xl px-3 py-2 border focus:outline-none ${
              modeConfig.isDark ? 'bg-slate-950 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800'
            }`}
          >
            <option value="ALL">All Statuses</option>
            <option value="ISSUED">Active / Issued</option>
            <option value="VERIFIED">Verified</option>
            <option value="REVOKED">Revoked / Deleted</option>
          </select>

          {/* Refresh */}
          <button
            type="button"
            onClick={fetchCertificates}
            title="Refresh list"
            className="p-2 rounded-xl border border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* View Audit Trail Button */}
          <button
            type="button"
            id="btn-view-audit-logs"
            onClick={handleOpenAuditDrawer}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
              modeConfig.isDark
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <History className="w-3.5 h-3.5 text-indigo-400" />
            <span>Audit Trail</span>
          </button>

          {/* Issue New Certificate Button */}
          <button
            type="button"
            id="btn-issue-certificate-modal"
            onClick={handleOpenIssueModal}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${accentConfig.btnPrimaryClass} text-white shadow hover:opacity-90`}
          >
            <Plus className="w-4 h-4" />
            <span>Issue Certificate</span>
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Content: Table / Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
          <span>Loading student certificates...</span>
        </div>
      ) : certificates.length === 0 ? (
        <div
          className={`p-12 text-center rounded-2xl border ${
            modeConfig.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <Award className="w-12 h-12 mx-auto text-slate-500 mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Certificates Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            No certificate records match your selected search or filter criteria. Click "Issue Certificate" to generate one.
          </p>
          <button
            type="button"
            onClick={handleOpenIssueModal}
            className={`mt-4 px-4 py-2 rounded-xl text-xs font-semibold ${accentConfig.btnPrimaryClass} text-white shadow`}
          >
            Issue New Certificate
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {certificates.map((cert) => (
            <CertificateCard
              key={cert.id}
              certificate={cert}
              isAdmin={true}
              onViewDetails={(c) => setPreviewCert(c)}
              onEdit={(c) => handleOpenEditModal(c)}
              onDelete={(c) => setCertToRevoke(c)}
            />
          ))}
        </div>
      ) : (
        /* Data Table View */
        <div
          className={`rounded-xl border overflow-hidden shadow-sm ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead
                className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                  modeConfig.isDark ? 'bg-slate-950/60 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <tr>
                  <th className="p-3.5 pl-4">Certificate No / Code</th>
                  <th className="p-3.5">Student Recipient</th>
                  <th className="p-3.5">Type & Title</th>
                  <th className="p-3.5">Issue Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Attachment</th>
                  <th className="p-3.5 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {certificates.map((cert) => {
                  const typeMeta = certificateService.getTypeMeta(cert.type);
                  const statusBadge = certificateService.getStatusBadge(cert.status);

                  return (
                    <tr
                      key={cert.id}
                      className={`hover:bg-slate-800/30 transition-colors ${
                        cert.isDeleted ? 'opacity-60 bg-rose-500/5' : ''
                      }`}
                    >
                      {/* Cert No & Code */}
                      <td className="p-3.5 pl-4">
                        <div className="font-mono font-bold text-slate-200">{cert.certificateNumber}</div>
                        <div className="font-mono text-[10px] text-emerald-400 mt-0.5 flex items-center gap-1">
                          <span>{cert.verificationCode}</span>
                        </div>
                      </td>

                      {/* Student */}
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-200">{cert.studentName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {cert.admissionNumber} · {cert.className}
                        </div>
                      </td>

                      {/* Type & Title */}
                      <td className="p-3.5 max-w-xs">
                        <span
                          className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${typeMeta.badgeClass} mb-1`}
                        >
                          {typeMeta.label}
                        </span>
                        <div className="font-medium text-slate-300 truncate">{cert.title}</div>
                      </td>

                      {/* Issue Date */}
                      <td className="p-3.5 text-slate-300 font-mono">{cert.issueDate}</td>

                      {/* Status */}
                      <td className="p-3.5">
                        <span
                          className={`inline-block text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>

                      {/* Attachment */}
                      <td className="p-3.5">
                        {cert.attachment ? (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const access = await certificateService.downloadAttachment(cert.id);
                                window.open(access.downloadUrl, '_blank');
                              } catch (err: any) {
                                alert(err.message || 'Download failed');
                              }
                            }}
                            className="flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 transition underline underline-offset-2"
                          >
                            <Paperclip className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[100px]">{cert.attachment.originalName}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">None</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 pr-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            id={`admin-view-${cert.id}`}
                            onClick={() => setPreviewCert(cert)}
                            title="Official Certificate View / Print"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            id={`admin-edit-${cert.id}`}
                            onClick={() => handleOpenEditModal(cert)}
                            title="Edit Certificate"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {!cert.isDeleted && (
                            <button
                              type="button"
                              id={`admin-revoke-${cert.id}`}
                              onClick={() => setCertToRevoke(cert)}
                              title="Revoke / Delete Certificate"
                              className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Revocation Confirmation Modal */}
      {certToRevoke && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${
              modeConfig.isDark ? 'bg-slate-900 border-rose-500/40 text-slate-100' : 'bg-white border-rose-300 text-slate-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold">Revoke Certificate Credential</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Are you sure you want to revoke <strong className="text-slate-200">{certToRevoke.certificateNumber}</strong> issued to{' '}
                  <strong className="text-slate-200">{certToRevoke.studentName}</strong>?
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Reason for Revocation * (Mandatory Audit Trail)
              </label>
              <textarea
                rows={3}
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="e.g. Disciplinary revocation / Issued in clerical error / Replacement certificate issued..."
                required
                className={`w-full text-xs rounded-xl p-3 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-rose-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-rose-500/40'
                }`}
              />
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              Rule 3 & 51 Compliance: The certificate will be marked as REVOKED and public verifier queries will return an invalid/unverified status. All actions are indelibly recorded.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-inherit">
              <button
                type="button"
                onClick={() => {
                  setCertToRevoke(null);
                  setRevokeReason('');
                }}
                disabled={revoking}
                className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-revoke"
                onClick={handleRevokeConfirm}
                disabled={revoking || !revokeReason.trim()}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow transition disabled:opacity-50"
              >
                {revoking ? 'Revoking...' : 'Confirm Revocation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit History Drawer */}
      {isAuditDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end animate-fadeIn">
          <div
            className={`w-full max-w-lg h-full border-l shadow-2xl flex flex-col ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Drawer Header */}
            <div
              className={`p-4 border-b flex items-center justify-between gap-3 ${
                modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold">Certificate Audit Trail</h3>
                  <p className="text-[11px] text-slate-400">Institutional compliance event stream (PRD Section 51)</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAuditDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Logs List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingAudits ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-400" />
                  <span>Loading audit event history...</span>
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">No audit events found.</div>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                      modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-200">{log.action}</span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-slate-400 text-[11px]">{log.details}</p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-inherit">
                      <span>By: <strong className="text-slate-300">{log.performedByName}</strong> ({log.performedByRole})</span>
                      <span className="font-mono text-emerald-400">{log.certificateNumber}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Form Modal (Issuance & Modification) */}
      <CertificateFormModal
        isOpen={isFormModalOpen}
        initialCertificate={editingCert}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingCert(null);
        }}
        onSuccess={() => {
          fetchCertificates();
        }}
      />

      {/* Print Preview & Diploma Modal */}
      <CertificatePrintPreviewModal
        isOpen={Boolean(previewCert)}
        certificate={previewCert}
        onClose={() => setPreviewCert(null)}
      />
    </div>
  );
}
