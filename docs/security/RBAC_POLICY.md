# Security & RBAC Policy Specification

## Access Hierarchy
1. `SUPER_ADMIN`: School Principal / IT Director — full system rights.
2. `TEACHER`: Class educator — attendance, homework, subject diary.
3. `PARENT`: Guardian — view ward's records, submit leave notes, read notices.
4. `STUDENT`: Scholar — view assignments, timetable, and study materials.

## Protections
- Input sanitation against XSS & SQL Injection.
- Rate limiting on authentication routes (max 5 failed attempts per 15 minutes).
- Tenant partition verification on every query.
