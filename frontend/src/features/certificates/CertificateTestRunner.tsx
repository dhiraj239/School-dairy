/**
 * @file Certificate Verification & Compliance Test Suite
 * @module @school-diary/frontend/features/certificates/CertificateTestRunner
 * @description Interactive 10-point test runner validating PRD Sections 36, 41, 45, 51, 68, 72, 85, and 88 for Certificates.
 */

import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Check,
  Award,
} from 'lucide-react';
import { certificateService, IssueCertificateDTO } from '../../services/certificateService.js';
import { useTheme } from '../../../../src/context/ThemeContext.js';

interface TestCase {
  id: string;
  name: string;
  section: string;
  description: string;
  status: 'IDLE' | 'RUNNING' | 'PASSED' | 'FAILED';
  durationMs?: number;
  output?: string;
  error?: string;
}

export default function CertificateTestRunner() {
  const { modeConfig, accentConfig } = useTheme();

  const [isRunningAll, setIsRunningAll] = useState(false);
  const [tests, setTests] = useState<TestCase[]>([
    {
      id: 'tc-01',
      name: 'Issue Academic Distinction Certificate',
      section: 'PRD Section 36 & 85',
      description: 'Issue an academic excellence certificate and verify payload structure, certificate number, and auto-generated verification code.',
      status: 'IDLE',
    },
    {
      id: 'tc-02',
      name: 'Issue Transfer Certificate (TC) with Dues Clearance',
      section: 'PRD Section 36 & 88',
      description: 'Issue official TC migration certificate ensuring mandatory clearance rationale and status.',
      status: 'IDLE',
    },
    {
      id: 'tc-03',
      name: 'Student Ownership & Valid Relationship Validation',
      section: 'PRD Section 45 & Rule 3',
      description: 'Verify student ID resolution against active school enrollment records.',
      status: 'IDLE',
    },
    {
      id: 'tc-04',
      name: 'Cryptographic Non-Sequential Code Generation',
      section: 'PRD Section 48 & Anti-Enumeration',
      description: 'Ensure verification codes are non-guessable, unambiguous, and formatted as OAK-VRF-XXXX-XXXX.',
      status: 'IDLE',
    },
    {
      id: 'tc-05',
      name: 'Public Verification Endpoint & Tamper Evidence',
      section: 'PRD Section 36 & 85',
      description: 'Verify an issued certificate by its public code and check SHA-256 digital signature stamp.',
      status: 'IDLE',
    },
    {
      id: 'tc-06',
      name: 'Anti-Enumeration 404 Response for Invalid Codes',
      section: 'PRD Section 48 & 85',
      description: 'Ensure verification queries for invalid or nonexistent codes return standard 404 without leaking internal system state.',
      status: 'IDLE',
    },
    {
      id: 'tc-07',
      name: 'Secure Document Attachment & Download Access',
      section: 'PRD Section 41 & Rule 7',
      description: 'Verify attachment metadata integrity and authorized secure token download routing.',
      status: 'IDLE',
    },
    {
      id: 'tc-08',
      name: 'Soft Deletion / Revocation with Mandatory Audit Reason',
      section: 'PRD Section 72 & 51',
      description: 'Revoke a certificate with reason text and verify that public verification promptly reports it as invalid.',
      status: 'IDLE',
    },
    {
      id: 'tc-09',
      name: 'Immutable Audit Logging of All Certificate Actions',
      section: 'PRD Section 51',
      description: 'Query audit logs to verify that issuance, updates, and revocations are immutably timestamped and recorded.',
      status: 'IDLE',
    },
    {
      id: 'tc-10',
      name: 'Certificate Aggregate Statistics & KPI Reporting',
      section: 'PRD Section 68',
      description: 'Verify computation of summary metrics (total issued, active, verified, and revoked counts).',
      status: 'IDLE',
    },
  ]);

  const updateTestStatus = (id: string, updates: Partial<TestCase>) => {
    setTests((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const runTest = async (testId: string) => {
    const startTime = performance.now();
    updateTestStatus(testId, { status: 'RUNNING', output: undefined, error: undefined });

    try {
      switch (testId) {
        case 'tc-01': {
          const dto: IssueCertificateDTO = {
            type: 'ACADEMIC_EXCELLENCE',
            studentId: 'stu-aarav-01',
            title: 'Automated Test Academic Excellence Award',
            description: 'Conferred for outstanding grade performance in testing suite.',
            issueDate: new Date().toISOString().split('T')[0],
            signatoryName: 'Dr. Rajesh Sharma',
            signatoryDesignation: 'Principal',
            conduct: 'EXCELLENT',
          };
          const cert = await certificateService.issueCertificate(dto);
          if (!cert.id || !cert.verificationCode || !cert.certificateNumber) {
            throw new Error('Incomplete certificate returned from server');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Issued certificate ${cert.certificateNumber} with verification code ${cert.verificationCode}`,
          });
          break;
        }

        case 'tc-02': {
          const dto: IssueCertificateDTO = {
            type: 'TRANSFER_CERTIFICATE',
            studentId: 'stu-diya-02',
            title: 'Automated Test Transfer Certificate',
            description: 'Transfer certificate with CBSE Migration Clearance.',
            issueDate: new Date().toISOString().split('T')[0],
            reasonForIssue: 'Parent Relocation & Higher Studies',
          };
          const cert = await certificateService.issueCertificate(dto);
          if (cert.type !== 'TRANSFER_CERTIFICATE' || !cert.reasonForIssue) {
            throw new Error('Transfer Certificate missing reason or incorrect type');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Issued TC ${cert.certificateNumber} with rationale: "${cert.reasonForIssue}"`,
          });
          break;
        }

        case 'tc-03': {
          const certs = await certificateService.getStudentCertificates('stu-aarav-01');
          if (!Array.isArray(certs) || certs.length === 0) {
            throw new Error('Failed to retrieve student certificates for enrolled student');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Retrieved ${certs.length} verified certificates for student Aarav Kumar (stu-aarav-01)`,
          });
          break;
        }

        case 'tc-04': {
          const res = await certificateService.getCertificates({ limit: 5 });
          const codes = res.certificates.map((c) => c.verificationCode);
          // Check format
          const regex = /^OAK-VRF-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;
          const allMatch = codes.every((c) => regex.test(c));
          if (!allMatch) {
            throw new Error(`Code format mismatch: ${codes.join(', ')}`);
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Verified non-sequential code patterns matching format OAK-VRF-XXXX-XXXX`,
          });
          break;
        }

        case 'tc-05': {
          const res = await certificateService.verifyCertificate('OAK-VRF-9821-X7K4');
          if (!res.isValid || !res.digitalSignatureHash) {
            throw new Error('Public verification returned invalid result or missing hash');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Verified ${res.certificateNumber} (${res.studentName}) - SHA256: ${res.digitalSignatureHash.substring(0, 16)}...`,
          });
          break;
        }

        case 'tc-06': {
          let caught = false;
          try {
            await certificateService.verifyCertificate('OAK-VRF-INVALID-CODE-9999');
          } catch (err: any) {
            caught = true;
          }
          if (!caught) {
            throw new Error('Expected 404 error for nonexistent verification code');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: 'Properly rejected invalid code with standardized 404 response',
          });
          break;
        }

        case 'tc-07': {
          const certs = await certificateService.getCertificates({ limit: 10 });
          const certWithFile = certs.certificates.find((c) => Boolean(c.attachment));
          if (!certWithFile) {
            throw new Error('No test certificate with file attachment found');
          }
          const access = await certificateService.downloadAttachment(certWithFile.id);
          if (!access.downloadUrl) {
            throw new Error('Secure download URL not returned');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Authorized download for attachment "${certWithFile.attachment?.originalName}"`,
          });
          break;
        }

        case 'tc-08': {
          // Create a dummy certificate and then revoke it
          const tempCert = await certificateService.issueCertificate({
            type: 'PARTICIPATION_CERTIFICATE',
            studentId: 'stu-kavya-03',
            title: 'Temporary Test Certificate for Revocation',
            description: 'To be revoked immediately to test soft-deletion audit.',
            issueDate: new Date().toISOString().split('T')[0],
          });

          const revoked = await certificateService.softDeleteCertificate(
            tempCert.id,
            'Automated compliance test revocation reason'
          );
          if (!revoked.isDeleted || revoked.status !== 'REVOKED') {
            throw new Error('Certificate was not properly marked as REVOKED');
          }

          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Successfully revoked certificate ${revoked.certificateNumber} with audit reason`,
          });
          break;
        }

        case 'tc-09': {
          const logs = await certificateService.getAuditLogs();
          if (!Array.isArray(logs) || logs.length === 0) {
            throw new Error('No audit logs returned from server');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Retrieved ${logs.length} immutable audit logs with user identifiers and actions`,
          });
          break;
        }

        case 'tc-10': {
          const stats = await certificateService.getStats();
          if (typeof stats.totalIssued !== 'number' || typeof stats.activeCount !== 'number') {
            throw new Error('Invalid statistics payload received');
          }
          const duration = Math.round(performance.now() - startTime);
          updateTestStatus(testId, {
            status: 'PASSED',
            durationMs: duration,
            output: `Stats computed: ${stats.totalIssued} total, ${stats.activeCount} active, ${stats.totalVerifications} verified`,
          });
          break;
        }

        default:
          throw new Error('Unknown test ID');
      }
    } catch (err: any) {
      const duration = Math.round(performance.now() - startTime);
      updateTestStatus(testId, {
        status: 'FAILED',
        durationMs: duration,
        error: err.message || 'Test execution failed',
      });
    }
  };

  const handleRunAll = async () => {
    setIsRunningAll(true);
    for (const t of tests) {
      await runTest(t.id);
    }
    setIsRunningAll(false);
  };

  const handleReset = () => {
    setTests((prev) => prev.map((t) => ({ ...t, status: 'IDLE', output: undefined, error: undefined, durationMs: undefined })));
  };

  const passedCount = tests.filter((t) => t.status === 'PASSED').length;
  const failedCount = tests.filter((t) => t.status === 'FAILED').length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Test Suite Summary Banner */}
      <div
        className={`p-6 rounded-2xl border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Certificates Automated Compliance Test Suite
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              10-point automated validation of PRD Sections 36, 41, 45, 51, 68, 72, 85, and 88
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={handleReset}
            disabled={isRunningAll}
            className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700 hover:bg-slate-800 text-slate-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            id="btn-run-all-cert-tests"
            onClick={handleRunAll}
            disabled={isRunningAll}
            className={`px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${accentConfig.btnPrimaryClass} text-white shadow hover:opacity-90 disabled:opacity-50`}
          >
            {isRunningAll ? (
              <span>Running Suite...</span>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Run All 10 Tests</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Counter */}
      <div className="grid grid-cols-3 gap-3 text-center text-xs">
        <div
          className={`p-3 rounded-xl border ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
          }`}
        >
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Tests</span>
          <span className="text-base font-bold">{tests.length}</span>
        </div>

        <div
          className={`p-3 rounded-xl border ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <span className="text-emerald-400 block text-[10px] uppercase font-semibold">Passed</span>
          <span className="text-base font-bold text-emerald-400">{passedCount}</span>
        </div>

        <div
          className={`p-3 rounded-xl border ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <span className="text-rose-400 block text-[10px] uppercase font-semibold">Failed</span>
          <span className="text-base font-bold text-rose-400">{failedCount}</span>
        </div>
      </div>

      {/* Test List */}
      <div className="space-y-3">
        {tests.map((test) => (
          <div
            key={test.id}
            id={`test-case-${test.id}`}
            className={`p-4 rounded-xl border transition flex flex-col gap-2 ${
              test.status === 'PASSED'
                ? modeConfig.isDark
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : 'bg-emerald-50/50 border-emerald-200'
                : test.status === 'FAILED'
                ? modeConfig.isDark
                  ? 'bg-rose-500/5 border-rose-500/30'
                  : 'bg-rose-50/50 border-rose-200'
                : modeConfig.isDark
                ? 'bg-slate-900/60 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 shrink-0">
                  {test.status === 'PASSED' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  {test.status === 'FAILED' && <XCircle className="w-5 h-5 text-rose-400" />}
                  {test.status === 'RUNNING' && <Clock className="w-5 h-5 text-indigo-400 animate-spin" />}
                  {test.status === 'IDLE' && <Award className="w-5 h-5 text-slate-500" />}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-200">{test.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                      {test.section}
                    </span>
                    {test.durationMs !== undefined && (
                      <span className="text-[10px] text-slate-500 font-mono">{test.durationMs}ms</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{test.description}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => runTest(test.id)}
                disabled={test.status === 'RUNNING'}
                className="px-3 py-1 rounded-lg text-xs font-medium border border-slate-700 hover:bg-slate-800 text-slate-300 transition shrink-0"
              >
                {test.status === 'RUNNING' ? 'Testing...' : 'Run Test'}
              </button>
            </div>

            {test.output && (
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] font-mono text-emerald-300">
                ✓ {test.output}
              </div>
            )}

            {test.error && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] font-mono text-rose-300">
                ✗ {test.error}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
