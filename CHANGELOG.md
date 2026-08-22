# Changelog & Version History

All notable changes to the **School Diary** platform are documented in this file according to the PRD Stage Roadmaps and Definition of Done.

## [2.0.0] - 2026-08-20 (Stage 2: Database Schema Design & Migration Setup)

### Added
- **Complete Relational Schema DDL** (`/database/schema/schema.sql`):
  - 18+ relational tables spanning Tenancy, Auth & RBAC, Academic Structure, Rosters, Daily Diary, Attendance, Circulars, Examinations, Timetables, and Security Audit Logs.
  - Strict foreign key constraints with `RESTRICT` for critical parent records and `CASCADE` for child collections.
  - Multi-tenant isolation enforced via `school_id` on all operational entities.
  - Comprehensive index definitions for high-frequency queries (roll-call, diary timeline, student history, admission lookups).
- **Sequential Migration Pipeline** (`/database/migrations/`):
  - `001_create_tenancy_and_schools.sql` & `.down.sql`
  - `002_create_roles_permissions_users.sql` & `.down.sql`
  - `003_create_academic_structure.sql` & `.down.sql`
  - `004_create_stakeholders_and_rosters.sql` & `.down.sql`
  - `005_create_diary_and_attendance.sql` & `.down.sql`
  - `006_create_circulars_exams_audit.sql` & `.down.sql`
- **Initial Data Seeds** (`/database/seeds/`):
  - `001_seed_master_tenants.sql`: Master school tenant, academic sessions, system roles, and permissions.
  - `002_seed_academic_structure.sql`: Grade levels 4 to 10, sections A/B, and core academic subjects.
  - `003_seed_users_and_rosters.sql`: Administrator, Teachers, Parents, Students, Class Teacher assignments, Subject assignments, and Parent-Student links.
  - `004_seed_diary_attendance_records.sql`: Diary homework with attachments, student attendance roll-call, leave requests, circulars, and audit logs.
  - `initial_data.ts`: Strongly typed in-memory seed dataset for mock testing and frontend interactive schema exploration.
- **TypeScript Type Definitions & Schema Metadata** (`/database/schema/`):
  - `schema.types.ts`: Interface models for all database entities.
  - `erd_data.ts`: Structured schema tables, fields, and index metadata for visual ERD rendering.
- **Backend Migration Runner & Connection Pool** (`/backend/src/database/`):
  - `connection.ts`: PostgreSQL pool service and transaction manager (`db.transaction()`).
  - `migrationRunner.ts`: Migration runner service supporting forward execution, rollback, and status verification.
- **Comprehensive Database Specification** (`/DATABASE_DOCUMENTATION.md`):
  - Entity-Relationship Diagram (ERD), full data dictionary, indexing rationale, constraint breakdown, and migration strategies.

---

## [1.0.0] - 2026-08-20 (Stage 1: Project Foundation & Repository Setup)

### Added
- Standardized directory layout matching Section 77 of the PRD (`/backend`, `/frontend`, `/database`, `/docs`, `/scripts`).
- Foundational documentation suite:
  - `PRD.md` (Product Requirements Document with 84 sections)
  - `TECHNICAL_DOCUMENTATION.md` (Architecture, security, and state management)
  - `API_DOCUMENTATION.md` (RESTful API contract specifications)
  - `DATABASE_DOCUMENTATION.md` (Schema blueprint and indexing strategy)
  - `SECURITY.md` (Multi-tenancy isolation and FERPA/COPPA compliance)
- Git configuration (`.gitignore`), licensing (`LICENSE`), and environment templates (`.env.example`).
