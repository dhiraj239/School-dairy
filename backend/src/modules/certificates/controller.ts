/**
 * @file Certificates Controller
 * @module @school-diary/backend/modules/certificates/controller
 * @description HTTP request handlers for Certificate Issuance, Multi-Role Querying, Verification, and Auditing (PRD Section 36, 46, 47, 48, 85).
 */

import { Request, Response, NextFunction } from 'express';
import { CertificateService, AuthenticatedUserContext } from './service.js';

export class CertificateController {
  private static service = CertificateService.getInstance();

  /**
   * Helper: Extract authenticated user from headers / token or development persona
   */
  private static getUserFromRequest(req: Request): AuthenticatedUserContext {
    const headerUserId = req.headers['x-user-id'] as string;
    const headerRole = req.headers['x-user-role'] as string;
    const headerName = req.headers['x-user-name'] as string;
    const headerEmail = req.headers['x-user-email'] as string;
    const headerSchoolId = req.headers['x-school-id'] as string;

    if (headerUserId || headerRole) {
      return {
        id: headerUserId || 'usr-admin-01',
        name: headerName || 'Dr. Rajesh Sharma',
        email: headerEmail || 'admin@oakridgeacademy.edu',
        role: headerRole || 'SCHOOL_ADMIN',
        schoolId: headerSchoolId || 'sch-oakridge-001',
      };
    }

    const reqUser = (req as any).user;
    if (reqUser) {
      return {
        id: reqUser.userId || reqUser.id || 'usr-admin-01',
        name: reqUser.name || 'Institutional Admin',
        email: reqUser.email || 'admin@oakridgeacademy.edu',
        role: reqUser.role || 'SCHOOL_ADMIN',
        schoolId: reqUser.schoolId || 'sch-oakridge-001',
      };
    }

    return {
      id: 'usr-admin-01',
      name: 'Dr. Rajesh Sharma',
      email: 'admin@oakridgeacademy.edu',
      role: 'SCHOOL_ADMIN',
      schoolId: 'sch-oakridge-001',
    };
  }

  /**
   * POST /api/v1/certificates
   * Issue a new student certificate
   */
  public static async issueCertificate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const certificate = await CertificateController.service.issueCertificate(req.body, user);

      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Certificate successfully issued.',
        data: certificate,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates
   * List certificates with filtering, searching, and RBAC
   */
  public static async getCertificates(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const query = {
        ...req.query,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        includeDeleted: req.query.includeDeleted === 'true',
      };

      const result = await CertificateController.service.getCertificates(query as any, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates/stats
   * Summary metrics for dashboard
   */
  public static async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const result = await CertificateController.service.getCertificates({ limit: 1 }, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result.stats,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates/:id
   * Get single certificate by ID
   */
  public static async getCertificateById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const certificate = await CertificateController.service.getCertificateById(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: certificate,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/v1/certificates/:id
   * Update certificate details (Admin only)
   */
  public static async updateCertificate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const updated = await CertificateController.service.updateCertificate(req.params.id, req.body, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Certificate successfully updated.',
        data: updated,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/v1/certificates/:id
   * Soft delete / Revoke certificate with reason (Section 72)
   */
  public static async softDeleteCertificate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const deleted = await CertificateController.service.softDeleteCertificate(req.params.id, req.body, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Certificate successfully revoked and archived.',
        data: deleted,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates/verify/:code
   * POST /api/v1/certificates/verify
   * Public Verification Endpoint
   */
  public static async verifyCertificate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const codeOrNumber = req.params.code || req.body?.code || req.query?.code as string;
      const verification = await CertificateController.service.verifyCertificate(codeOrNumber);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Certificate authenticity verified successfully.',
        data: verification,
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates/student/:studentId
   * Retrieve certificates for student/parent portal
   */
  public static async getStudentCertificates(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const result = await CertificateController.service.getCertificates(
        { studentId: req.params.studentId, limit: 100 },
        user
      );

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: result.certificates,
        meta: {
          total: result.total,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates/:id/download
   * Secure attachment download handler (Rule 7)
   */
  public static async downloadAttachment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const access = await CertificateController.service.getSecureDownloadAccess(req.params.id, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Secure download authorized.',
        data: {
          certificateId: access.certificate.id,
          certificateNumber: access.certificate.certificateNumber,
          attachment: access.certificate.attachment,
          downloadUrl: access.downloadUrl,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/certificates/:id/audits
   * GET /api/v1/certificates/audits
   * Retrieve audit logs
   */
  public static async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = CertificateController.getUserFromRequest(req);
      const certId = req.params.id;
      const logs = await CertificateController.service.getAuditLogs(certId, user);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: logs,
        meta: {
          total: logs.length,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }
}
