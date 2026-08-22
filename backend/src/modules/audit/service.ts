/**
 * @file Audit Log Service
 * @module @school-diary/backend/modules/audit/service
 */

import { auditRepository } from './repository.js';
import { CreateAuditLogDTO, AuditLogRecord, AuditFilterParams } from './types.js';

class AuditService {
  public async logAction(dto: CreateAuditLogDTO): Promise<AuditLogRecord> {
    return auditRepository.createLog(dto);
  }

  public async getAuditLogs(params: AuditFilterParams, user: any): Promise<{ logs: AuditLogRecord[]; total: number }> {
    // Enforce authorization: Only admins can view audit logs
    if (!user || (user.role !== 'SCHOOL_ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN')) {
      throw Object.assign(new Error('Unauthorized access to audit logs. Administrator privileges required.'), { statusCode: 403 });
    }
    return auditRepository.getFilteredLogs(params);
  }

  public async getLogDetail(id: string, user: any): Promise<AuditLogRecord> {
    if (!user || (user.role !== 'SCHOOL_ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN')) {
      throw Object.assign(new Error('Unauthorized access to audit logs.'), { statusCode: 403 });
    }
    const log = await auditRepository.getLogById(id);
    if (!log) {
      throw Object.assign(new Error('Audit log record not found'), { statusCode: 404 });
    }
    return log;
  }
}

export const auditService = new AuditService();
