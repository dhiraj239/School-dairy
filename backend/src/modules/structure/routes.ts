/**
 * @file School Structure API Routes
 * @module @school-diary/backend/modules/structure/routes
 * @description Express routes for Stage 6 School Structure Management (PRD Sections 16-26, 44, 45, 55, 82).
 */

import { Router } from 'express';
import { StructureController } from './controller.js';
import { authenticateToken, requireRoles } from '../../middleware/auth.js';

export const structureRoutes = Router();

const requireAdmin = requireRoles('SUPER_ADMIN', 'SCHOOL_ADMIN');
const requireStaff = requireRoles('SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER');

// Test suite endpoint (accessible to administrators)
structureRoutes.post('/test-suite/run', authenticateToken, requireAdmin, StructureController.runStage6Tests);

// Statistics and Hierarchy
structureRoutes.get('/stats', authenticateToken, StructureController.getStructureStats);
structureRoutes.get('/hierarchy', authenticateToken, StructureController.getSchoolHierarchy);
structureRoutes.get('/hierarchy/:schoolId', authenticateToken, StructureController.getSchoolHierarchy);

// 1. Schools (PRD Section 16)
structureRoutes.get('/schools', authenticateToken, StructureController.listSchools);
structureRoutes.post('/schools', authenticateToken, requireAdmin, StructureController.createSchool);
structureRoutes.put('/schools/:id', authenticateToken, requireAdmin, StructureController.updateSchool);
structureRoutes.delete('/schools/:id', authenticateToken, requireAdmin, StructureController.deleteSchool);

// 2. Academic Years (PRD Section 17)
structureRoutes.get('/academic-years', authenticateToken, StructureController.listAcademicYears);
structureRoutes.post('/academic-years', authenticateToken, requireAdmin, StructureController.createAcademicYear);
structureRoutes.put('/academic-years/:id', authenticateToken, requireAdmin, StructureController.updateAcademicYear);
structureRoutes.delete('/academic-years/:id', authenticateToken, requireAdmin, StructureController.deleteAcademicYear);

// 3. Classes (PRD Section 21)
structureRoutes.get('/classes', authenticateToken, StructureController.listClasses);
structureRoutes.post('/classes', authenticateToken, requireAdmin, StructureController.createClass);
structureRoutes.put('/classes/:id', authenticateToken, requireAdmin, StructureController.updateClass);
structureRoutes.delete('/classes/:id', authenticateToken, requireAdmin, StructureController.deleteClass);

// 4. Sections (PRD Section 22)
structureRoutes.get('/sections', authenticateToken, StructureController.listSections);
structureRoutes.post('/sections', authenticateToken, requireAdmin, StructureController.createSection);
structureRoutes.put('/sections/:id', authenticateToken, requireAdmin, StructureController.updateSection);
structureRoutes.delete('/sections/:id', authenticateToken, requireAdmin, StructureController.deleteSection);

// 5. Subjects (PRD Section 23)
structureRoutes.get('/subjects', authenticateToken, StructureController.listSubjects);
structureRoutes.post('/subjects', authenticateToken, requireAdmin, StructureController.createSubject);
structureRoutes.put('/subjects/:id', authenticateToken, requireAdmin, StructureController.updateSubject);
structureRoutes.delete('/subjects/:id', authenticateToken, requireAdmin, StructureController.deleteSubject);

// 6. Teachers (PRD Section 20)
structureRoutes.get('/teachers', authenticateToken, StructureController.listTeachers);
structureRoutes.post('/teachers', authenticateToken, requireAdmin, StructureController.createTeacher);
structureRoutes.put('/teachers/:id', authenticateToken, requireAdmin, StructureController.updateTeacher);
structureRoutes.delete('/teachers/:id', authenticateToken, requireAdmin, StructureController.deleteTeacher);

// 7. Teacher Course Assignments (PRD Section 24)
structureRoutes.get('/teacher-assignments', authenticateToken, StructureController.listTeacherAssignments);
structureRoutes.post('/teacher-assignments', authenticateToken, requireAdmin, StructureController.createTeacherAssignment);
structureRoutes.delete('/teacher-assignments/:id', authenticateToken, requireAdmin, StructureController.deleteTeacherAssignment);

// 8. Students & Enrollments (PRD Section 18)
structureRoutes.get('/students', authenticateToken, StructureController.listStudents);
structureRoutes.post('/students', authenticateToken, requireAdmin, StructureController.createStudent);
structureRoutes.put('/students/:id', authenticateToken, requireAdmin, StructureController.updateStudent);
structureRoutes.delete('/students/:id', authenticateToken, requireAdmin, StructureController.deleteStudent);
structureRoutes.post('/students/enroll', authenticateToken, requireAdmin, StructureController.enrollStudent);
structureRoutes.get('/students/:id/enrollments', authenticateToken, StructureController.getStudentEnrollments);

// 9. Parents & Ward Linking (PRD Section 19)
structureRoutes.get('/parents', authenticateToken, StructureController.listParents);
structureRoutes.post('/parents', authenticateToken, requireAdmin, StructureController.createParent);
structureRoutes.post('/parents/link-ward', authenticateToken, requireAdmin, StructureController.linkParentToStudent);
structureRoutes.delete('/parents/link-ward/:linkId', authenticateToken, requireAdmin, StructureController.unlinkParentFromStudent);
