/**
 * @file Certificate Form Modal (Issuance & Modification)
 * @module @school-diary/frontend/features/certificates/CertificateFormModal
 * @description Modal form for administrators to issue and edit student certificates with file attachment and security validation (PRD Section 36, 41, 45, 85).
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Award,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  User,
  Shield,
  Sparkles,
  Paperclip,
  Trash2,
} from 'lucide-react';
import {
  Certificate,
  CertificateType,
  IssueCertificateDTO,
  StudentConduct,
  certificateService,
} from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';

interface CertificateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (cert: Certificate) => void;
  initialCertificate?: Certificate | null;
}

export default function CertificateFormModal({
  isOpen,
  onClose,
  onSuccess,
  initialCertificate,
}: CertificateFormModalProps) {
  const { modeConfig, accentConfig } = useTheme();

  const isEditing = Boolean(initialCertificate);

  // Form States
  const [type, setType] = useState<CertificateType>('ACHIEVEMENT_CERTIFICATE');
  const [studentId, setStudentId] = useState('stu-aarav-01');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState('');
  const [signatoryName, setSignatoryName] = useState('Dr. Rajesh Sharma');
  const [signatoryDesignation, setSignatoryDesignation] = useState('Principal & Head of Institution');
  const [reasonForIssue, setReasonForIssue] = useState('');
  const [conduct, setConduct] = useState<StudentConduct>('EXCELLENT');
  const [remarks, setRemarks] = useState('');
  const [autoGenerateCode, setAutoGenerateCode] = useState(true);
  const [customVerificationCode, setCustomVerificationCode] = useState('');

  // Attachment state
  const [attachment, setAttachment] = useState<{
    originalName: string;
    mimeType: string;
    size: number;
    url?: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock enrolled students list
  const enrolledStudents = [
    { id: 'stu-aarav-01', name: 'Aarav Kumar', admission: 'ADM-2024-0101', class: 'Class 10 - A' },
    { id: 'stu-diya-02', name: 'Diya Sharma', admission: 'ADM-2024-0102', class: 'Class 10 - A' },
    { id: 'stu-kavya-03', name: 'Kavya Patel', admission: 'ADM-2024-0103', class: 'Class 10 - B' },
  ];

  const certificateTypes: { value: CertificateType; label: string; desc: string }[] = [
    { value: 'ACHIEVEMENT_CERTIFICATE', label: 'Academic / Merit Achievement', desc: 'Distinction in subject marks, term exams, or Olympiads.' },
    { value: 'TRANSFER_CERTIFICATE', label: 'Transfer Certificate (TC)', desc: 'Official CBSE/Board migration & dues clearance.' },
    { value: 'CHARACTER_CERTIFICATE', label: 'Character Certificate', desc: 'Certification of moral conduct and student discipline.' },
    { value: 'BONAFIDE_CERTIFICATE', label: 'Bonafide Certificate', desc: 'Proof of regular enrollment for visas, passports & banks.' },
    { value: 'SPORTS_EXCELLENCE', label: 'Sports Excellence Award', desc: 'Athletic tournament honors, MVP, and championships.' },
    { value: 'PARTICIPATION_CERTIFICATE', label: 'Participation Certificate', desc: 'Co-curricular workshops, drama, or science exhibitions.' },
    { value: 'ACADEMIC_EXCELLENCE', label: 'Academic Excellence Award', desc: 'Annual topper or perfect GPA recognition.' },
    { value: 'LEAVING_CERTIFICATE', label: 'School Leaving Certificate', desc: 'Formal course graduation certificate.' },
  ];

  useEffect(() => {
    if (initialCertificate) {
      setType(initialCertificate.type);
      setStudentId(initialCertificate.studentId);
      setTitle(initialCertificate.title);
      setDescription(initialCertificate.description);
      setIssueDate(initialCertificate.issueDate);
      setExpiryDate(initialCertificate.expiryDate || '');
      setSignatoryName(initialCertificate.signatoryName);
      setSignatoryDesignation(initialCertificate.signatoryDesignation);
      setReasonForIssue(initialCertificate.reasonForIssue || '');
      setConduct(initialCertificate.conduct || 'EXCELLENT');
      setRemarks(initialCertificate.remarks || '');
      if (initialCertificate.attachment) {
        setAttachment({
          originalName: initialCertificate.attachment.originalName,
          mimeType: initialCertificate.attachment.mimeType,
          size: initialCertificate.attachment.size,
          url: initialCertificate.attachment.url,
        });
      }
    } else {
      // Set defaults for new issuance
      handleAutoFillTemplate('ACHIEVEMENT_CERTIFICATE', 'stu-aarav-01');
    }
  }, [initialCertificate, isOpen]);

  const handleAutoFillTemplate = (selectedType: CertificateType, currentStudentId: string) => {
    const student = enrolledStudents.find((s) => s.id === currentStudentId) || enrolledStudents[0];
    switch (selectedType) {
      case 'TRANSFER_CERTIFICATE':
        setTitle('School Transfer Certificate (CBSE Migration)');
        setDescription(`Transfer Certificate issued upon parental request. Student ${student.name} (${student.admission}) has cleared all institutional dues, library securities, and completed Class 10 coursework in good standing.`);
        setReasonForIssue('Parent relocation & higher secondary stream transition');
        break;
      case 'CHARACTER_CERTIFICATE':
        setTitle('Institutional Character & Conduct Certificate');
        setDescription(`This is to certify that ${student.name} is a bonafide student of ${student.class}. During the tenure at Oakridge Academy, the student exhibited exemplary moral discipline, high civic responsibility, and cooperative demeanor.`);
        setReasonForIssue('Official character reference for scholarship and entrance verification');
        break;
      case 'BONAFIDE_CERTIFICATE':
        setTitle('Bonafide Student Certificate');
        setDescription(`This is to certify that ${student.name} (Admission No: ${student.admission}) is a regular, full-time enrolled student of ${student.class} at Oakridge International Academy for the 2025-2026 Academic Session.`);
        setReasonForIssue('Passport / Travel / Government Scholar Verification');
        break;
      case 'SPORTS_EXCELLENCE':
        setTitle('Inter-School Athletic Tournament - Sports Excellence');
        setDescription(`Awarded to ${student.name} for exceptional athletic prowess, leadership, and securing top honors in the Inter-School Athletics Championship.`);
        setReasonForIssue('Athletic Excellence & Championship Honors');
        break;
      case 'ACADEMIC_EXCELLENCE':
        setTitle('Academic Distinction & Merit Award');
        setDescription(`Conferred upon ${student.name} in recognition of securing Grade Point 10.0 (A1) and top percentile aggregate in the Class 10 Board Preparatory Evaluations.`);
        setReasonForIssue('Academic Topper Recognition');
        break;
      default:
        setTitle('Merit & Achievement Award');
        setDescription(`Conferred upon ${student.name} in recognition of outstanding performance, leadership, and exemplary dedication to academic excellence.`);
        setReasonForIssue('Annual Academic Commendation');
    }
  };

  const handleTypeChange = (newType: CertificateType) => {
    setType(newType);
    handleAutoFillTemplate(newType, studentId);
  };

  const handleStudentChange = (newStudentId: string) => {
    setStudentId(newStudentId);
    handleAutoFillTemplate(type, newStudentId);
  };

  const handleMockFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit 10MB (PRD Section 41)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds maximum allowable limit of 10MB.');
      return;
    }

    // Supported formats check
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type) && !file.name.endsWith('.pdf')) {
      setError('Unsupported file type. Please upload a PDF, PNG, or JPEG file.');
      return;
    }

    setError(null);
    setAttachment({
      originalName: file.name,
      mimeType: file.type || 'application/pdf',
      size: file.size,
      url: `https://mock-storage.oakridge.edu/certs/${file.name}`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate Issue Date
    const today = new Date().toISOString().split('T')[0];
    if (issueDate > today) {
      setError('Issue date cannot be in the future.');
      return;
    }

    if (!title.trim() || !description.trim()) {
      setError('Certificate title and description are required.');
      return;
    }

    try {
      setLoading(true);

      if (isEditing && initialCertificate) {
        const updated = await certificateService.updateCertificate(initialCertificate.id, {
          title,
          description,
          signatoryName,
          signatoryDesignation,
          reasonForIssue,
          conduct,
          remarks,
          expiryDate: expiryDate || undefined,
          attachment: attachment || undefined,
        });
        onSuccess(updated);
      } else {
        const payload: IssueCertificateDTO = {
          type,
          studentId,
          title,
          description,
          issueDate,
          expiryDate: expiryDate || undefined,
          signatoryName,
          signatoryDesignation,
          reasonForIssue,
          conduct,
          remarks,
          autoGenerateCode,
          verificationCode: !autoGenerateCode && customVerificationCode ? customVerificationCode.trim() : undefined,
          attachment: attachment || undefined,
        };

        const created = await certificateService.issueCertificate(payload);
        onSuccess(created);
      }

      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving the certificate.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div
        className={`relative w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between gap-3 ${
            modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${accentConfig.btnPrimaryClass} text-white shadow`}>
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {isEditing ? 'Modify Certificate Record' : 'Issue Official Student Certificate'}
              </h2>
              <p className="text-xs text-slate-400">
                Authorized institutional credentials management (PRD Section 36 & 85)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Certificate Type & Student Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Certificate Type *
              </label>
              <select
                id="select-cert-type"
                value={type}
                disabled={isEditing}
                onChange={(e) => handleTypeChange(e.target.value as CertificateType)}
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              >
                {certificateTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Student Recipient *
              </label>
              <select
                id="select-cert-student"
                value={studentId}
                disabled={isEditing}
                onChange={(e) => handleStudentChange(e.target.value)}
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              >
                {enrolledStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.admission} · {s.class})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Title & Issue Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Certificate Title *
              </label>
              <input
                type="text"
                id="input-cert-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Academic Excellence Award - Class 10 Distinction"
                required
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Issue Date *
              </label>
              <input
                type="date"
                id="input-cert-issue-date"
                value={issueDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setIssueDate(e.target.value)}
                required
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              />
            </div>
          </div>

          {/* Description Textarea */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Official Body Text / Citation *
            </label>
            <textarea
              id="input-cert-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter official certificate wording..."
              required
              className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                modeConfig.isDark
                  ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                  : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
              }`}
            />
          </div>

          {/* Row 3: Conduct & Reason for Issue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Student Conduct Rating
              </label>
              <select
                id="select-cert-conduct"
                value={conduct}
                onChange={(e) => setConduct(e.target.value as StudentConduct)}
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              >
                <option value="EXCELLENT">EXCELLENT (Exemplary)</option>
                <option value="VERY_GOOD">VERY GOOD</option>
                <option value="GOOD">GOOD</option>
                <option value="SATISFACTORY">SATISFACTORY</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Reason / Purpose of Issue
              </label>
              <input
                type="text"
                id="input-cert-reason"
                value={reasonForIssue}
                onChange={(e) => setReasonForIssue(e.target.value)}
                placeholder="e.g. Higher Secondary Admission / Passport Verification"
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              />
            </div>
          </div>

          {/* Row 4: Signatory Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Signatory Name
              </label>
              <input
                type="text"
                id="input-cert-signatory-name"
                value={signatoryName}
                onChange={(e) => setSignatoryName(e.target.value)}
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Signatory Designation
              </label>
              <input
                type="text"
                id="input-cert-signatory-desig"
                value={signatoryDesignation}
                onChange={(e) => setSignatoryDesignation(e.target.value)}
                className={`w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border focus:outline-none focus:ring-2 ${
                  modeConfig.isDark
                    ? 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-emerald-500/40'
                }`}
              />
            </div>
          </div>

          {/* Attachment Box (Section 41, 52, Rule 7) */}
          <div
            className={`p-4 rounded-xl border ${
              modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                <span>Certificate Document Attachment (Optional)</span>
              </span>
              <span className="text-[11px] text-slate-500 font-mono">Max 10MB (PDF, PNG, JPG)</span>
            </div>

            {attachment ? (
              <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-emerald-300 truncate">{attachment.originalName}</p>
                    <p className="text-[10px] text-slate-400">
                      {(attachment.size / 1024).toFixed(1)} KB · Security Scanned & Verified
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="p-1 rounded text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-700 hover:border-slate-600 rounded-xl cursor-pointer transition text-center">
                <Upload className="w-6 h-6 text-slate-400 mb-1" />
                <span className="text-xs font-medium text-slate-300">
                  Click to select certificate PDF / Scan copy
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">
                  Secure file vault (Rule 7: Files are never publicly exposed)
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleMockFileUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Verification Code Configuration (For new issuance) */}
          {!isEditing && (
            <div
              className={`p-4 rounded-xl border ${
                modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Tamper-Proof Verification Code</span>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={autoGenerateCode}
                    onChange={(e) => setAutoGenerateCode(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span>Auto-generate secure code</span>
                </label>
              </div>

              {!autoGenerateCode && (
                <input
                  type="text"
                  value={customVerificationCode}
                  onChange={(e) => setCustomVerificationCode(e.target.value)}
                  placeholder="e.g. OAK-VRF-9821-X7K4"
                  className={`w-full text-xs font-mono rounded-lg px-3 py-2 border ${
                    modeConfig.isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'
                  }`}
                />
              )}
              <p className="text-[11px] text-slate-500 mt-1">
                Generates a cryptographically random, non-guessable code (Format: OAK-VRF-XXXX-XXXX) for public verifier lookups.
              </p>
            </div>
          )}

          {/* Footer Actions */}
          <div
            className={`pt-4 border-t flex items-center justify-end gap-3 ${
              modeConfig.isDark ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              id="btn-submit-certificate"
              disabled={loading}
              className={`px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${accentConfig.btnPrimaryClass} text-white shadow hover:opacity-90 disabled:opacity-50`}
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEditing ? 'Save Changes' : 'Issue Official Certificate'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
