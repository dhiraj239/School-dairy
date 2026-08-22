/**
 * @file Server Entry Point (Express + Vite)
 * @description Serves API endpoints for Authentication, Sessions, RBAC, and mounts Vite middleware for frontend development and production.
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { authRoutes } from './backend/src/modules/auth/routes.js';
import { rbacRoutes } from './backend/src/modules/rbac/routes.js';
import { userRoutes } from './backend/src/modules/users/routes.js';
import { structureRoutes } from './backend/src/modules/structure/routes.js';
import { attendanceRoutes } from './backend/src/modules/attendance/routes.js';
import { notesRoutes } from './backend/src/modules/classroom-notes/routes.js';
import { filesRoutes } from './backend/src/modules/files/routes.js';
import { timetableRoutes } from './backend/src/modules/timetable/routes.js';
import { assignmentsRoutes } from './backend/src/modules/assignments/routes.js';
import { announcementRoutes } from './backend/src/modules/announcements/routes.js';
import { messagingRoutes } from "./backend/src/modules/messaging/routes.js";
import { notificationRoutes } from "./backend/src/modules/notifications/routes.js";
import { queryRoutes } from "./backend/src/modules/queries/routes.js";
import { eventRoutes } from "./backend/src/modules/events/routes.js";
import { examinationRoutes } from "./backend/src/modules/examinations/routes.js";
import { resultRoutes } from "./backend/src/modules/results/routes.js";
import { certificateRoutes } from "./backend/src/modules/certificates/routes.js";
import { auditRoutes } from "./backend/src/modules/audit/routes.js";
import { searchRoutes } from "./backend/src/modules/search/routes.js";
import { analyticsRoutes } from "./backend/src/modules/analytics/routes.js";
import { securityTestRoutes } from "./backend/src/modules/security-test/routes.js";
import { performanceRoutes } from "./backend/src/modules/performance/routes.js";
import { accessibilityRoutes } from "./backend/src/modules/accessibility/routes.js";
import { monitoringRoutes } from "./backend/src/modules/monitoring/routes.js";
import { deploymentRoutes } from "./backend/src/modules/deployment/routes.js";
import { generalApiLimiter } from './backend/src/middleware/rateLimit.js';
import { securityHeaders } from './backend/src/middleware/securityHeaders.js';
import { compressionMiddleware } from './backend/src/middleware/compression.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares
  app.use(compressionMiddleware);
  app.use(securityHeaders);
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // General API Rate Limiting
  app.use('/api/', generalApiLimiter);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      stage: 'Stage 18: Certificates Module',
      service: 'School Diary Core API',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    });
  });

  // Authentication API Routes (PRD Section 14, 46)
  app.use('/api/v1/auth', authRoutes);

  // RBAC & Access Control Routes (PRD Section 13, 85, 88)
  app.use('/api/v1/rbac', rbacRoutes);

  // User Management Routes (PRD Section 15, 45, 51, 72, 74)
  app.use('/api/v1/users', userRoutes);

  // School Structure Management Routes (PRD Section 16-26, 44, 45, 55, 82)
  app.use('/api/v1/structure', structureRoutes);

  // Attendance Management Routes (PRD Section 27, 45, 51, 68, 85, 88)
  app.use('/api/v1/attendance', attendanceRoutes);

  // Classroom Notes Routes (PRD Section 28, 41)
  app.use('/api/v1/classroom-notes', notesRoutes);
  
  // Assignments Routes (PRD Section 29, 41, 67, 68)
  app.use('/api/v1/assignments', assignmentsRoutes);

  // Files Routes
  app.use('/api/v1/files', filesRoutes);

  // Timetable Routes
  app.use('/api/v1/timetable', timetableRoutes);

  // Messages Routes
  app.use("/api/v1/messages", messagingRoutes);

  // Notifications Routes
  app.use("/api/v1/notifications", notificationRoutes);
  app.use('/api/v1/announcements', announcementRoutes);
  app.use("/api/v1/queries", queryRoutes);
  app.use("/api/v1/events", eventRoutes);
  app.use("/api/v1/examinations", examinationRoutes);
  app.use("/api/v1/results", resultRoutes);
  app.use("/api/v1/certificates", certificateRoutes);
  app.use("/api/v1/audit", auditRoutes);
  app.use("/api/v1/search", searchRoutes);
  app.use("/api/v1/analytics", analyticsRoutes);
  app.use("/api/v1/security-test", securityTestRoutes);
  app.use("/api/v1/performance", performanceRoutes);
  app.use("/api/v1/accessibility", accessibilityRoutes);
  app.use("/api/v1/monitoring", monitoringRoutes);
  app.use("/api/v1/deployment", deploymentRoutes);

  // Catch-all 404 for API routes
  app.use('/api', (req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.warn(`[API 404] Not Found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
      success: false,
      statusCode: 404,
      error: {
        code: 'NOT_FOUND',
        message: `API route not found: ${req.method} ${req.originalUrl}`
      }
    });
  });

  // Global Error Handler for API routes
  app.use('/api', (err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    const statusCode = err.statusCode || 500;
    if (statusCode >= 500) {
      console.error('[API Error]:', err);
    } else {
      console.warn(`[API Warning ${statusCode}]:`, err.message);
    }
    res.status(statusCode).json({
      success: false,
      statusCode,
      error: {
        code: err.code || 'INTERNAL_SERVER_ERROR',
        message: err.message || 'An unexpected internal server error occurred.',
        details: err.details || [],
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
      },
    });
  });

  // Vite middleware for development / Static files for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[School Diary API] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server Boot Failure]:', err);
  process.exit(1);
});
