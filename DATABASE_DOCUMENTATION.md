# Database Documentation & Schema Specification
**Document Version:** 2.0.0 (Stage 2: Database Schema & Migration Setup)  
**Database Engine:** PostgreSQL 14+ / ANSI SQL Relational Storage  
**Compliance & PRD Coverage:** Sections 16-26, 44, 45, 55, 65, 66, 72, 77

---

## 1. Executive Summary & Design Principles (PRD Section 65, 66)

The School Diary database architecture enforces multi-school tenant isolation, strict referential integrity with foreign key cascades/restricts, historical data immutability, atomic transactions, and high-performance indexing for daily academic workflows.

### Core Architectural Principles:
1. **Multi-Tenancy & School Isolation (Section 16, 55)**:
   - All tenant entities (`users`, `academic_years`, `classes`, `sections`, `subjects`, `teachers`, `students`, `parents`, `diary_entries`, `attendance_records`, `circulars`) include a mandatory `school_id` foreign key referencing `schools(id)`.
2. **Academic Year Scoping & Historical Preservation (Section 17, 44 Rule 4)**:
   - All temporal academic data (`classes`, `sections`, `students`, `diary_entries`, `attendance_records`, `examinations`, `timetable_slots`) are explicitly scoped to an `academic_year_id`. Past sessions can be locked (`is_locked = TRUE`) to guarantee tamper-proof historical archiving.
3. **Optimized Query Indexing (Section 65)**:
   - Compound indexes are provisioned for ultra-fast lookup:
     - Section daily diary timeline: `(section_id, due_date)`
     - Roll call attendance: `(section_id, attendance_date)`
     - Student attendance history: `(student_id, attendance_date)`
     - Fast admission number search: `(school_id, admission_number)`
     - Teacher assignment lookup: `(section_id, subject_id)`
4. **Referential Integrity & Constraints**:
   - Unique constraints prevent duplicate enrollments, duplicate emails per school, and duplicate roll numbers within a section.
   - `ON DELETE RESTRICT` protects core parent entities (e.g. deleting a school or academic year is blocked if dependent records exist).
   - `ON DELETE CASCADE` is applied only to strict child collections (e.g. `diary_attachments` cascade with `diary_entries`).
5. **Soft Deletes (Section 15, 72)**:
   - `deleted_at` timestamps on `schools`, `users`, and `students` preserve relational auditability without permanent data destruction.

---

## 2. Entity-Relationship Model (ERD)

```
                          ┌───────────────────────────┐
                          │          schools          │ (Tenant Hub)
                          └─────────────┬─────────────┘
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           ▼                            ▼                            ▼
┌─────────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│   academic_years    │      │        roles        │      │     permissions     │
└──────────┬──────────┘      └──────────┬──────────┘      └──────────┬──────────┘
           │                            │                            │
           │                            ▼                            ▼
           │                 ┌─────────────────────┐      ┌─────────────────────┐
           │                 │        users        │◄─────┤   role_permissions  │
           │                 └──────────┬──────────┘      └─────────────────────┘
           │                            │
           │         ┌──────────────────┼──────────────────┐
           │         ▼                  ▼                  ▼
           │  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
           │  │   teachers   │   │   parents    │   │user_sessions │
           │  └──────┬───────┘   └──────┬───────┘   └──────────────┘
           │         │                  │
           ▼         ▼                  ▼
┌────────────────────────────┐   ┌─────────────────────────────┐
│          classes           │   │       parent_students       │
└──────────────┬─────────────┘   └──────────────┬──────────────┘
               │                                │
               ▼                                ▼
┌────────────────────────────┐   ┌─────────────────────────────┐
│          sections          │◄──┤          students           │
└──────────────┬─────────────┘   └──────────────┬──────────────┘
               │                                │
    ┌──────────┴──────────┬─────────────────────┼────────────────────┐
    ▼                     ▼                     ▼                    ▼
┌──────────────┐   ┌──────────────┐   ┌───────────────────┐   ┌──────────────┐
│ diary_entries│   │attendance_rec│   │  leave_requests   │   │  circulars   │
└──────┬───────┘   └──────────────┘   └───────────────────┘   └──────┬───────┘
       │                                                             │
       ▼                                                             ▼
┌──────────────┐                                              ┌──────────────┐
│diary_attachm │                                              │circular_attac│
└──────────────┘                                              └──────────────┘
```

---

## 3. Detailed Data Dictionary (PRD Sections 16-26, 45)

### 3.1 `schools` (PRD Section 16, 55)
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` | UUIDv4 tenant identifier |
| `name` | `VARCHAR(255)` | `NOT NULL` | Registered institutional name |
| `code` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Unique code (e.g. `OAK-2026`) |
| `affiliation_number` | `VARCHAR(100)` | `NULLABLE` | Board accreditation code |
| `board` | `VARCHAR(100)` | `NOT NULL, DEFAULT 'CBSE'` | CBSE, ICSE, IB, State |
| `email` | `VARCHAR(255)` | `NOT NULL` | Official institute email |
| `phone` | `VARCHAR(50)` | `NOT NULL` | Main administrative phone |
| `address` | `TEXT` | `NOT NULL` | Physical street address |
| `city` | `VARCHAR(100)` | `NOT NULL` | City |
| `state` | `VARCHAR(100)` | `NOT NULL` | State / Province |
| `postal_code` | `VARCHAR(20)` | `NOT NULL` | Postal PIN code |
| `country` | `VARCHAR(100)` | `DEFAULT 'India'` | Country |
| `logo_url` | `VARCHAR(500)` | `NULLABLE` | School emblem image URL |
| `timezone` | `VARCHAR(50)` | `DEFAULT 'Asia/Kolkata'` | IANA timezone |
| `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Active tenant flag |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record modification timestamp |
| `deleted_at` | `TIMESTAMPTZ` | `NULLABLE` | Soft delete marker |

### 3.2 `academic_years` (PRD Section 17)
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` | UUIDv4 identifier |
| `school_id` | `VARCHAR(36)` | `NOT NULL, FK -> schools(id)` | Associated school tenant |
| `name` | `VARCHAR(50)` | `NOT NULL` | Session title (e.g. `2026-2027`) |
| `start_date` | `DATE` | `NOT NULL` | Session start date |
| `end_date` | `DATE` | `NOT NULL` | Session completion date |
| `is_current` | `BOOLEAN` | `DEFAULT FALSE` | Active operational year |
| `is_locked` | `BOOLEAN` | `DEFAULT FALSE` | Read-only historical lock |

### 3.3 `users` (PRD Section 18-20, 45)
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` | UUIDv4 identifier |
| `school_id` | `VARCHAR(36)` | `NOT NULL, FK -> schools(id)` | Tenant boundary |
| `role_id` | `VARCHAR(36)` | `NOT NULL, FK -> roles(id)` | Role reference |
| `email` | `VARCHAR(255)` | `NOT NULL` | Unique login email per school |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Bcrypt salted hash (rounds >= 12) |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | User given name |
| `last_name` | `VARCHAR(100)` | `NOT NULL` | User family name |
| `phone_number` | `VARCHAR(20)` | `NULLABLE` | Contact telephone number |
| `avatar_url` | `VARCHAR(500)` | `NULLABLE` | Avatar asset path |
| `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Login authorization flag |
| `last_login_at` | `TIMESTAMPTZ` | `NULLABLE` | Most recent login timestamp |

### 3.4 `students` (PRD Section 18)
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` | UUIDv4 student identifier |
| `user_id` | `VARCHAR(36)` | `UNIQUE, NOT NULL, FK -> users(id)` | Linked user account |
| `school_id` | `VARCHAR(36)` | `NOT NULL, FK -> schools(id)` | Tenant school |
| `academic_year_id` | `VARCHAR(36)` | `NOT NULL, FK -> academic_years(id)`| Enrolled session |
| `section_id` | `VARCHAR(36)` | `NOT NULL, FK -> sections(id)` | Assigned classroom section |
| `admission_number` | `VARCHAR(50)` | `NOT NULL` | Unique admission ID (e.g. `ADM-2024-0012`)|
| `roll_number` | `VARCHAR(30)` | `NOT NULL` | Class roll number (e.g. `05-A-01`) |
| `date_of_birth` | `DATE` | `NOT NULL` | Student birth date |
| `gender` | `VARCHAR(20)` | `NOT NULL` | Male, Female, Other |
| `blood_group` | `VARCHAR(10)` | `NULLABLE` | Medical blood group |
| `admission_date` | `DATE` | `NOT NULL` | Date admitted to institution |
| `enrollment_status`| `VARCHAR(30)` | `DEFAULT 'ACTIVE'` | ACTIVE, TRANSFERRED, GRADUATED |

### 3.5 `diary_entries` (PRD Section 27-30)
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` | UUIDv4 identifier |
| `school_id` | `VARCHAR(36)` | `NOT NULL, FK -> schools(id)` | Tenant isolation |
| `academic_year_id` | `VARCHAR(36)` | `NOT NULL, FK -> academic_years(id)`| Academic session |
| `section_id` | `VARCHAR(36)` | `NOT NULL, FK -> sections(id)` | Target section |
| `subject_id` | `VARCHAR(36)` | `NOT NULL, FK -> subjects(id)` | Academic subject |
| `teacher_id` | `VARCHAR(36)` | `NOT NULL, FK -> teachers(id)` | Authoring educator |
| `entry_type` | `VARCHAR(30)` | `DEFAULT 'HOMEWORK'` | HOMEWORK, CLASSWORK, PROJECT |
| `title` | `VARCHAR(255)` | `NOT NULL` | Diary heading |
| `content` | `TEXT` | `NOT NULL` | Detailed instructions & references |
| `due_date` | `DATE` | `NOT NULL` | Submission deadline |
| `estimated_minutes`| `INT` | `DEFAULT 30` | Expected student effort |
| `is_published` | `BOOLEAN` | `DEFAULT TRUE` | Visibility flag |

### 3.6 `attendance_records` (PRD Section 31-35)
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` | UUIDv4 identifier |
| `school_id` | `VARCHAR(36)` | `NOT NULL, FK -> schools(id)` | Tenant school |
| `academic_year_id` | `VARCHAR(36)` | `NOT NULL, FK -> academic_years(id)`| Academic year |
| `section_id` | `VARCHAR(36)` | `NOT NULL, FK -> sections(id)` | Class section |
| `student_id` | `VARCHAR(36)` | `NOT NULL, FK -> students(id)` | Student roll record |
| `marked_by_teacher_id`| `VARCHAR(36)` | `NOT NULL, FK -> teachers(id)` | Educator who marked roll |
| `attendance_date` | `DATE` | `NOT NULL` | Roll call date |
| `status` | `VARCHAR(20)` | `NOT NULL` | PRESENT, ABSENT, LATE, EXCUSED |
| `reason` | `TEXT` | `NULLABLE` | Excuse notes or remarks |

---

## 4. Migration Architecture & Strategy (PRD Section 77)

The migration system follows an ordered sequence of idempotent DDL scripts stored in `database/migrations/`:

| Version | Migration Script | Down Script (Rollback) | Entities Created |
|---|---|---|---|
| **001** | `001_create_tenancy_and_schools.sql` | `001_create_tenancy_and_schools.down.sql` | `schema_migrations`, `schools`, `academic_years` |
| **002** | `002_create_roles_permissions_users.sql` | `002_create_roles_permissions_users.down.sql` | `roles`, `permissions`, `role_permissions`, `users`, `user_sessions` |
| **003** | `003_create_academic_structure.sql` | `003_create_academic_structure.down.sql` | `classes`, `sections`, `subjects` |
| **004** | `004_create_stakeholders_and_rosters.sql` | `004_create_stakeholders_and_rosters.down.sql` | `teachers`, `parents`, `class_teachers`, `teacher_assignments`, `students`, `parent_students` |
| **005** | `005_create_diary_and_attendance.sql` | `005_create_diary_and_attendance.down.sql` | `diary_entries`, `diary_attachments`, `assignment_submissions`, `attendance_records`, `leave_requests` |
| **006** | `006_create_circulars_exams_audit.sql` | `006_create_circulars_exams_audit.down.sql` | `circulars`, `circular_attachments`, `circular_acknowledgments`, `examinations`, `exam_subjects`, `exam_results`, `timetable_slots`, `audit_logs` |

---

## 5. Seed Pipeline & Initial Data Verification

The seed data files in `database/seeds/` populate realistic institutional records:
1. `001_seed_master_tenants.sql`: Master school `Oakridge International Academy`, Academic Year `2026-2027`, 5 system roles, and 9 granular permissions.
2. `002_seed_academic_structure.sql`: Grades 4-10, Sections A & B, and 6 core academic subjects (Math, Science, English, Social Studies, CS, Art).
3. `003_seed_users_and_rosters.sql`: Administrator, 2 Teachers, 2 Parents, 3 Students, class coordinator allocations, and parent-child links.
4. `004_seed_diary_attendance_records.sql`: Real diary entries with worksheets, attendance history, leave request, and school circulars.
