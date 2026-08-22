-- Rollback Migration: 001_create_tenancy_and_schools
DROP TABLE IF EXISTS academic_years CASCADE;
DROP TABLE IF EXISTS schools CASCADE;
DROP TABLE IF EXISTS schema_migrations CASCADE;
