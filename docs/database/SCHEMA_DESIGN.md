# Database Schema Design Specification

## Tables & Relationships
- `roles` (1 : N) -> `users`
- `users` (1 : 1) -> `teacher_profiles` / `student_profiles` / `parent_profiles`
- `classes` (1 : N) -> `students`
- `classes` (1 : N) -> `diary_entries`
- `classes` (1 : N) -> `attendance_records`
- `parents` (N : M) -> `students` via `parent_students` junction table
