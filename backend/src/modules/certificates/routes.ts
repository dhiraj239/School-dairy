/**
 * @file Certificates API Routes
 * @module @school-diary/backend/modules/certificates/routes
 * @description Express routes for Certificate Issuance, Public Verification, Secure Download, and Auditing (PRD Section 36, 46).
 */

import { Router } from 'express';
import { CertificateController } from './controller.js';
import { optionalAuth } from '../../middleware/auth.js';

const router = Router();

// Apply optional authentication across certificate endpoints
router.use(optionalAuth);

// ==========================================
// Specific Endpoints (Must precede /:id)
// ==========================================
router.get('/stats', CertificateController.getStats);
router.get('/audits', CertificateController.getAuditLogs);
router.get('/verify/:code', CertificateController.verifyCertificate);
router.post('/verify', CertificateController.verifyCertificate);
router.get('/student/:studentId', CertificateController.getStudentCertificates);

// ==========================================
// Base CRUD & Operations
// ==========================================
router.post('/', CertificateController.issueCertificate);
router.get('/', CertificateController.getCertificates);
router.get('/:id', CertificateController.getCertificateById);
router.put('/:id', CertificateController.updateCertificate);
router.delete('/:id', CertificateController.softDeleteCertificate);

// ==========================================
// Secure Downloads & Item Audits
// ==========================================
router.get('/:id/download', CertificateController.downloadAttachment);
router.get('/:id/audits', CertificateController.getAuditLogs);

export const certificateRoutes = router;
