/**
 * @file Classroom Notes Service
 */
import { notesRepository } from './repository.js';
import { CreateNoteDTO, UpdateNoteDTO, NoteFilterQuery, ClassroomNote } from './types.js';
import { StructureRepository } from '../structure/repository.js';

const structureRepo = (StructureRepository as any).getInstance();

export class ClassroomNotesService {
  public async createNote(data: CreateNoteDTO, user: any): Promise<ClassroomNote> {
    // Validate authorization: Rule 2
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN') {
      const teachers = await structureRepo.getTeachers(user.schoolId);
      const teacherProfile = teachers.find((t: any) => t.userId === user.userId);
      
      if (!teacherProfile) {
        const err: any = new Error('Teacher profile not found.');
        err.statusCode = 404;
        throw err;
      }

      const assignments = await structureRepo.getTeacherAssignments({ teacherId: teacherProfile.id, classId: data.classId });
      const hasAccess = assignments.some((a: any) => 
        a.classId === data.classId && 
        (!data.sectionId || !a.sectionId || a.sectionId === data.sectionId) &&
        (!a.subjectId || a.subjectId === data.subjectId)
      );

      if (!hasAccess) {
        const err: any = new Error('Not authorized to create notes for this class/subject combination.');
        err.statusCode = 403;
        err.code = 'UNAUTHORIZED_CLASS_ACCESS';
        throw err;
      }
    }

    return await notesRepository.createNote(data, user.userId);
  }

  public async updateNote(noteId: string, data: UpdateNoteDTO, user: any): Promise<ClassroomNote> {
    const note = await notesRepository.getNoteById(noteId);
    if (!note) {
      const err: any = new Error('Note not found.');
      err.statusCode = 404;
      err.code = 'NOTE_NOT_FOUND';
      throw err;
    }

    // Admins can edit any note, teachers only their own
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN') {
      if (note.teacherId !== user.userId) {
        const err: any = new Error('Only the author can modify this note.');
        err.statusCode = 403;
        err.code = 'UNAUTHORIZED_NOTE_MODIFICATION';
        throw err;
      }
    }

    return await notesRepository.updateNote(noteId, data) as ClassroomNote;
  }

  public async deleteNote(noteId: string, user: any): Promise<void> {
    const note = await notesRepository.getNoteById(noteId);
    if (!note) {
      const err: any = new Error('Note not found.');
      err.statusCode = 404;
      err.code = 'NOTE_NOT_FOUND';
      throw err;
    }

    // Admins can delete any note, teachers only their own
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN') {
      if (note.teacherId !== user.userId) {
        const err: any = new Error('Only the author can delete this note.');
        err.statusCode = 403;
        err.code = 'UNAUTHORIZED_NOTE_DELETION';
        throw err;
      }
    }

    await notesRepository.deleteNote(noteId);
  }

  public async getTeacherNotes(teacherId: string, query: NoteFilterQuery): Promise<ClassroomNote[]> {
    return await notesRepository.listNotes({ ...query, teacherId });
  }

  public async getStudentNotes(studentId: string, query: NoteFilterQuery): Promise<ClassroomNote[]> {
    // Get student's enrollments
    const enrollments = await structureRepo.getStudentEnrollmentHistory(studentId);
    if (enrollments.length === 0) return [];
    
    // Simplification: use current (latest) enrollment
    const currentEnrollment = enrollments[0];
    
    // Get all notes for the enrolled class/section
    let notes = await notesRepository.listNotes({ 
      ...query, 
      classId: currentEnrollment.classId 
    });

    // Filter out notes that are explicitly for a different section
    notes = notes.filter(n => !n.sectionId || n.sectionId === currentEnrollment.sectionId);

    return notes;
  }

  public async getParentNotes(parentId: string, query: NoteFilterQuery): Promise<ClassroomNote[]> {
    // Get parent's linked students
    const links = await structureRepo.getParentStudentLinksByParentId(parentId);
    if (!links || links.length === 0) return [];

    let allNotes: ClassroomNote[] = [];
    for (const link of links) {
      const studentNotes = await this.getStudentNotes((link as any).studentId, query);
      allNotes = [...allNotes, ...studentNotes];
    }

    // Deduplicate notes if multiple students in same class
    const uniqueNotesMap = new Map<string, ClassroomNote>();
    for (const note of allNotes) {
      uniqueNotesMap.set(note.id, note);
    }

    return Array.from(uniqueNotesMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}

export const notesService = new ClassroomNotesService();
