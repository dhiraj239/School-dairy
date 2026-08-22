# School Diary App (SchoolDiary)

> **Enterprise Digital School Diary, Academic Communication, and Student Lifecycle Management Platform**  
> *Stage 1: Project Foundation & Repository Setup (PRD Section 77, 82, 83, 84)*

---

## 📌 Project Overview

**School Diary** is a comprehensive, multi-tenant digital diary and school management system designed to connect School Administrators, Teachers, Students, and Parents. It streamlines daily homework dissemination, attendance tracking, report cards, fee status, school circulars, direct parent-teacher communications, and academic progress monitoring into a secure, intuitive digital hub.

---

## 🏛️ Architecture & Project Structure (PRD Section 77)

The repository follows a clean, modular, domain-driven structure decoupling the Frontend Client, Backend API Service, Database Migrations, Test Suites, and File Storage.

```
school-diary-app/
├── README.md                          # Main project overview & setup guide
├── PRD.md                             # Comprehensive Product Requirement Document
├── TECHNICAL_DOCUMENTATION.md         # Full architectural & engineering guide
├── API_DOCUMENTATION.md               # RESTful API specifications & schemas
├── DATABASE_DOCUMENTATION.md          # ERD, Schema, Indexing & Migration specs
├── SECURITY_DOCUMENTATION.md          # RBAC, Auth, Encryption & Compliance specs
├── CHANGELOG.md                       # Semantic versioning release log
├── .env.example                       # Environment variables template
├── .gitignore                         # Version control exclusion rules
├── docs/                              # Detailed subsystem documentation
│   ├── product/                       # Roadmap, user stories & functional specs
│   ├── technical/                     # Technical architecture & deployment guides
│   ├── api/                           # Endpoint contracts, Postman/OpenAPI specs
│   ├── database/                      # Data models, constraints & query guides
│   ├── security/                      # Threat models, OWASP & audit policies
│   └── design/                        # UI/UX design tokens, layouts & mockups
├── frontend/                          # Client-Side Application (React/TypeScript)
│   ├── src/
│   │   ├── components/                # Reusable atom/molecule UI components
│   │   ├── layouts/                   # App shell, Navbar, Sidebar layouts
│   │   ├── pages/                     # Routed view components
│   │   ├── features/                  # Domain feature modules (attendance, diary, etc.)
│   │   ├── services/                  # API client services & HTTP handlers
│   │   ├── hooks/                     # Custom React hooks
│   │   ├── routes/                    # Route definitions & guards
│   │   ├── store/                     # Global state management
│   │   ├── types/                     # TypeScript models & interfaces
│   │   ├── utils/                     # Formatters, validators & helper functions
│   │   └── assets/                    # Static images, icons, fonts
│   └── package.json
├── backend/                           # Server-Side Application (Node/Express/TS)
│   ├── src/
│   │   ├── modules/                   # Feature modules (Auth, Diary, Students, etc.)
│   │   ├── middleware/                # Auth, RBAC, Validation, Error middlewares
│   │   ├── config/                    # Environment & database configs
│   │   ├── database/                  # Connection pools & query runners
│   │   ├── jobs/                      # Scheduled background crons & queues
│   │   ├── utils/                     # Logging, crypto, response helpers
│   │   └── app/                       # Express app bootstrap & router mount
│   └── package.json
├── database/                          # Database Management
│   ├── migrations/                    # Versioned SQL migration scripts
│   ├── seeds/                         # Default seed data (Roles, Admin, Samples)
│   └── schema/                        # Source database DDL & schema definition
├── tests/                             # Automated Test Suites
│   ├── unit/                          # Isolated unit tests
│   ├── integration/                   # Cross-module integration tests
│   ├── api/                           # HTTP API contract tests
│   └── e2e/                           # End-to-end user workflow tests
└── uploads/                           # Local Media & Document Storage
    ├── documents/                     # PDF circulars, official forms
    ├── avatars/                       # User profile pictures
    ├── assignments/                   # Homework attachments & submissions
    └── circulars/                     # Notice board attachments
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm** or **pnpm**: `v9.0.0+`
- **PostgreSQL**: `v14+` (or SQLite for local development)
- **Git**

### 2. Installation & Setup
```bash
# 1. Clone the repository
git clone https://github.com/organization/school-diary-app.git
cd school-diary-app

# 2. Configure Environment Variables
cp .env.example .env
# Edit .env with your database credentials and secrets

# 3. Install Root & Applet Dependencies
npm install

# 4. Run Development Server
npm run dev
```

---

## 🗺️ MVP Roadmap & Development Standards (PRD Section 82-84)

| Phase | Stage | Scope & Deliverables | Status |
|---|---|---|---|
| **Phase 1: Foundation** | **Stage 1** | **Repository Structure, Core Docs, Directory Blueprint, Git Config** | **✅ Done** |
| Phase 1: Foundation | Stage 2 | Database Schema, Migration Runner & Initial Seed Pipeline | ⏳ Upcoming |
| Phase 1: Foundation | Stage 3 | Backend Architecture, Auth Module, JWT & RBAC Engine | ⏳ Upcoming |
| Phase 2: Core Features | Stage 4 | Student & Teacher Master Roster & Profile Management | ⏳ Upcoming |
| Phase 2: Core Features | Stage 5 | Daily Diary Entry, Homework Broadcast & Tracking | ⏳ Upcoming |
| Phase 2: Core Features | Stage 6 | Attendance Marking, Leave Requests & Absence Alerts | ⏳ Upcoming |
| Phase 3: Engagement | Stage 7 | Circulars, Notice Board, Push/SMS Notification Engine | ⏳ Upcoming |
| Phase 3: Engagement | Stage 8 | Parent Portal, Fee Status & Direct Two-Way Messaging | ⏳ Upcoming |
| Phase 4: Release | Stage 9 | Full E2E Testing, Security Hardening & Production Deployment | ⏳ Upcoming |

---

## 🛡️ Definition of Done (DoD - PRD Section 84)

1. **Architecture Compliance**: All files and directories adhere strictly to PRD Section 77.
2. **Type Safety**: 100% strict TypeScript typing with zero `any` loopholes.
3. **Documentation**: All feature specs, API endpoints, and database schemas documented in `/docs`.
4. **Testing**: 80%+ test coverage across unit and integration tests.
5. **Security**: OWASP Top 10 compliance, salted bcrypt passwords, sanitized inputs, and granular RBAC.

---

## 📄 License
This project is licensed under the Apache 2.0 License.
