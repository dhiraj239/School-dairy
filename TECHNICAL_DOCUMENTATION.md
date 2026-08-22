# Technical Documentation (School Diary App)
**Document Version:** 1.0.0  
**Target Architecture:** Full-Stack Modular TypeScript (Node.js/Express + React/Tailwind)

---

## 1. System Architecture Overview (PRD Section 62 & 77)

The School Diary platform utilizes a modular, decoupled full-stack architecture designed for scalability, low latency, and enterprise-grade data isolation.

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Layer (SPA)                     │
│         React 18+ | TypeScript | Tailwind CSS | Vite        │
│   (Role-based UI: Admin Dashboard, Teacher & Parent Portals) │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTPS / JSON REST API
┌──────────────────────────────▼──────────────────────────────┐
│                    API Gateway & Middleware                 │
│      Express 4/5 | Rate Limiter | CORS | JWT Auth & RBAC     │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                     Core Business Modules                   │
│   ┌──────────────┐  ┌──────────────┐  ┌────────────────┐    │
│   │ Auth Module  │  │ Diary Module │  │ Roster Module  │    │
│   └──────────────┘  └──────────────┘  └────────────────┘    │
│   ┌──────────────┐  ┌──────────────┐  ┌────────────────┐    │
│   │ Attendance   │  │ Circulars    │  │ Communications │    │
│   └──────────────┘  └──────────────┘  └────────────────┘    │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                  Persistence & Storage Layer                │
│    PostgreSQL / Drizzle ORM | Local & S3 Storage | Jobs     │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack & Framework Choices

### 2.1 Frontend Framework
- **Runtime & Bundler**: React 19 / 18, Vite 6
- **Language**: TypeScript 5.8 (Strict Type Checking)
- **Styling**: Tailwind CSS v4 utility architecture
- **Icons**: Lucide React
- **Animations & Micro-interactions**: `motion/react`

### 2.2 Backend Framework
- **Runtime**: Node.js v18+ LTS
- **Framework**: Express.js
- **Execution / Compilation**: `tsx` (Dev), `esbuild` bundled CJS (Prod)
- **Authentication**: JsonWebTokens (JWT) with HTTP-only refresh tokens & Bcrypt password hashing
- **File Processing**: Multer with MIME validation and secure filesystem segregation

### 2.3 Database & Migrations
- **Primary DBMS**: PostgreSQL 14+ (Compatible with SQLite / Cloud SQL)
- **Schema Management**: Versioned DDL migration scripts with rollbacks (`database/migrations/`)
- **Seeding Pipeline**: Idempotent SQL seeds for roles, baseline permissions, and test rosters.

---

## 3. Directory Specification (PRD Section 77)

### 3.1 Frontend (`/frontend/src/`)
- `components/`: Pure, dumb UI atoms, buttons, cards, modal dialogs, form inputs.
- `layouts/`: Master shells (AdminLayout, ParentLayout, TeacherLayout, AuthLayout).
- `pages/`: Page containers handling route-level state and orchestration.
- `features/`: Vertical domain slices (e.g., `features/diary/`, `features/attendance/`).
- `services/`: Axios/Fetch API client abstractions with automatic token injection.
- `hooks/`: Domain & utility React hooks (`useAuth`, `useDiary`, `useAttendance`).
- `routes/`: React Router tree configuration with RBAC route guards.
- `store/`: Central state stores (Auth, active ward, theme preferences).
- `types/`: Domain interfaces and DTO definitions.
- `utils/`: Date formatters, string masks, and validation helpers.

### 3.2 Backend (`/backend/src/`)
- `modules/`: Domain sub-routers and controllers (Auth, Users, Classes, Diary, Attendance).
- `middleware/`: Token verification, Role-based Access Control (RBAC), error handler, multer upload interceptor.
- `config/`: Centralized typed configuration object loaded from `.env`.
- `database/`: Database connection pool and transaction helpers.
- `jobs/`: Scheduled crons for notification dispatch and daily attendance roll-ups.
- `utils/`: Winston logger, HTTP error envelope factory, hashing tools.
- `app/`: Express application assembly and health check endpoints.

---

## 4. Environment Lifecycle & Deployment Workflow

1. **Development**: Run `npm run dev` in workspace root.
2. **Production Build**: Executes `npm run build` which bundles frontend static assets into `dist/` and compiles backend into `dist/server.cjs`.
3. **Execution**: `node dist/server.cjs` initiates container listening on `0.0.0.0:3000`.
