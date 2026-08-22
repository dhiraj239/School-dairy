/**
 * @file Audit Log Repository (In-Memory Store with Seed Data & Persistence)
 * @module @school-diary/backend/modules/audit/repository
 */

import { AuditLogRecord, CreateAuditLogDTO, AuditFilterParams } from './types.js';

class AuditRepository {
  private auditLogs: AuditLogRecord[] = [
    {
      id: 'aud-001',
      userId: 'usr-admin-01',
      userName: 'Dr. Rajesh Sharma',
      userRole: 'SCHOOL_ADMIN',
      action: 'LOGIN',
      module: 'AUTH',
      description: 'Administrator successfully logged into School Diary enterprise portal.',
      targetResource: 'Session',
      targetId: 'ses-001',
      ipAddress: '192.168.1.50',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
    {
      id: 'aud-002',
      userId: 'usr-admin-01',
      userName: 'Dr. Rajesh Sharma',
      userRole: 'SCHOOL_ADMIN',
      action: 'CERTIFICATE_ISSUE',
      module: 'CERTIFICATES',
      description: 'Issued official Transfer Certificate (TC-2026-0089) for student Aarav Patel.',
      targetResource: 'Certificate',
      targetId: 'cert-089',
      afterValues: { certificateNumber: 'TC-2026-0089', type: 'TRANSFER_CERTIFICATE' },
      ipAddress: '192.168.1.50',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'aud-003',
      userId: 'usr-teacher-01',
      userName: 'Priya Verma',
      userRole: 'TEACHER',
      action: 'RESULT_MODIFY',
      module: 'RESULTS',
      description: 'Modified Math Term 2 final grade for student Ananya Sharma.',
      targetResource: 'ExamResult',
      targetId: 'res-102',
      beforeValues: { score: 78, grade: 'B' },
      afterValues: { score: 85, grade: 'A' },
      ipAddress: '192.168.1.85',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'aud-004',
      userId: 'usr-admin-01',
      userName: 'Dr. Rajesh Sharma',
      userRole: 'SCHOOL_ADMIN',
      action: 'ROLE_CHANGE',
      module: 'RBAC',
      description: 'Updated permissions for Assistant Librarian role.',
      targetResource: 'Role',
      targetId: 'role-lib',
      beforeValues: { permissions: ['VIEW_BOOKS'] },
      afterValues: { permissions: ['VIEW_BOOKS', 'ISSUE_BOOKS', 'MANAGE_FINES'] },
      ipAddress: '192.168.1.50',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'aud-005',
      userId: 'usr-unknown',
      userName: 'Unknown User',
      userRole: 'GUEST',
      action: 'LOGIN_FAILED',
      module: 'AUTH',
      description: 'Failed login attempt with incorrect credentials for username hacker123.',
      targetResource: 'Auth',
      ipAddress: '203.0.113.42',
      userAgent: 'Python-urllib/3.9',
      status: 'FAILURE',
      timestamp: new Date(Date.now() - 900000).toISOString(),
    },
  ];

  public async createLog(dto: CreateAuditLogDTO): Promise<AuditLogRecord> {
    const record: AuditLogRecord = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: dto.userId || 'system',
      userName: dto.userName || 'System Service',
      userRole: dto.userRole || 'SYSTEM',
      action: dto.action,
      module: dto.module || 'GENERAL',
      description: dto.description,
      targetResource: dto.targetResource,
      targetId: dto.targetId,
      beforeValues: dto.beforeValues,
      afterValues: dto.afterValues,
      ipAddress: dto.ipAddress || '127.0.0.1',
      userAgent: dto.userAgent || 'School Diary Core Service',
      status: dto.status || 'SUCCESS',
      timestamp: new Date().toISOString(),
    };

    this.auditLogs.unshift(record);
    // Keep max 2000 in memory
    if (this.auditLogs.length > 2000) {
      this.auditLogs = this.auditLogs.slice(0, 2000);
    }
    return record;
  }

  public async getFilteredLogs(params: AuditFilterParams): Promise<{ logs: AuditLogRecord[]; total: number }> {
    let filtered = [...this.auditLogs];

    if (params.userId) {
      filtered = filtered.filter(l => l.userId === params.userId);
    }
    if (params.action) {
      filtered = filtered.filter(l => l.action === params.action);
    }
    if (params.module) {
      filtered = filtered.filter(l => l.module.toLowerCase() === params.module?.toLowerCase());
    }
    if (params.startDate) {
      filtered = filtered.filter(l => new Date(l.timestamp) >= new Date(params.startDate!));
    }
    if (params.endDate) {
      filtered = filtered.filter(l => new Date(l.timestamp) <= new Date(params.endDate!));
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        l =>
          l.description.toLowerCase().includes(q) ||
          l.userName?.toLowerCase().includes(q) ||
          l.targetResource?.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
      );
    }

    const total = filtered.length;
    const page = params.page || 1;
    const limit = params.limit || 50;
    const start = (page - 1) * limit;
    const logs = filtered.slice(start, start + limit);

    return { logs, total };
  }

  public async getLogById(id: string): Promise<AuditLogRecord | null> {
    return this.auditLogs.find(l => l.id === id) || null;
  }
}

export const auditRepository = new AuditRepository();
