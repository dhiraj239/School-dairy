# Product Requirement Document (PRD)
## Project: School Diary Application (SchoolDiary)
**Document Version:** 1.0.0  
**Phase:** Phase 1 — Foundation  
**Status:** Approved & Implemented (Stage 1)  

---

## 1. Executive Summary & Vision
The **School Diary Application** is an enterprise-grade academic communication and student management solution. Traditional paper-based school diaries suffer from lost notices, delayed homework handoffs, unread circulars, and fragmented parent-teacher communications. SchoolDiary digitizes the entire student academic companion into a unified, multi-role web platform.

---

## 2. Core Stakeholder Personas & Roles (RBAC)

1. **Super Admin / Principal**:
   - Manages school configurations, academic years, classes, sections, and subjects.
   - Assigns teacher and student roles.
   - Monitors institution-wide attendance, notices, and audit logs.

2. **Teacher / Class Coordinator**:
   - Posts daily diary entries, homework with deadline dates and file attachments.
   - Marks daily student attendance (Present, Absent, Late, Excused).
   - Generates term remarks, grades, and tracks student progress.
   - Communicates with parents via moderated announcements.

3. **Parent / Guardian**:
   - Accesses unified child profile (multi-child switcher for parents with multiple wards).
   - Views daily homework, submission status, and teacher remarks.
   - Reviews real-time attendance logs and submits digital leave requests.
   - Receives instant circulars, emergency announcements, and fee schedules.

4. **Student**:
   - Checks daily assigned homework, due dates, and downloads teacher study materials.
   - Views timetable, exam schedules, and academic reports.

---

## 3. PRD Section 77: Repository & Directory Structure

To ensure enterprise maintainability and seamless cross-functional team collaboration, the project strictly mandates the following directory structure:

- `/docs`: Product, Technical, API, Database, Security, and Design documentation.
- `/frontend`: Client-side single-page application built with React, TypeScript, and Tailwind CSS.
- `/backend`: Server-side REST API built with Node.js, Express, and TypeScript.
- `/database`: Versioned migrations, seeds, and schema definitions.
- `/tests`: Automated test matrix (Unit, Integration, API, E2E).
- `/uploads`: Segregated storage for documents, avatars, assignments, and circulars.

---

## 4. PRD Section 82: MVP Roadmap & Phasing

- **Phase 1: Foundation (Current)**
  - Stage 1: Repository Structure & Foundational Documentation
  - Stage 2: Database Schema & Migration Runner
  - Stage 3: Core Backend & Authentication / RBAC Engine
- **Phase 2: Core Academic Features**
  - Stage 4: Student & Teacher Directory & Class Rosters
  - Stage 5: Digital Diary & Homework Distribution System
  - Stage 6: Daily Attendance Tracking & Leave Application Management
- **Phase 3: Communication & Parent Engagement**
  - Stage 7: School Circulars, Emergency Broadcasts & Notifications
  - Stage 8: Parent Portal, Multi-Ward Support & Direct Messaging
- **Phase 4: Optimization, Security & Release**
  - Stage 9: E2E Testing, Auditing, Role-hardening & Production Launch

---

## 5. PRD Section 83: Feature Development Standard

Every subsequent feature branch and implementation stage must provide:
1. **Requirements Specification**: Explicit mapping to PRD Section IDs.
2. **Schema & Migration Updates**: Non-breaking database DDL scripts.
3. **API Contract**: Documented in `API_DOCUMENTATION.md` with request/response schemas.
4. **Automated Tests**: Unit and integration test coverage.
5. **Security Review**: Role validation and input sanitation.

---

## 6. PRD Section 84: Definition of Done (DoD)

A stage or feature is formally considered **DONE** when:
- ✅ Code adheres to all architectural constraints without arbitrary folder proliferation.
- ✅ 100% Type-checked in strict mode without compilation warnings.
- ✅ All new API routes are documented with payload examples.
- ✅ Error handling follows standardized HTTP error envelope formats.
- ✅ Environment variables are updated in `.env.example`.
- ✅ CHANGELOG.md is updated with stage deliverables.
