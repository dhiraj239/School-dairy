/**
 * @file Classroom Notes Data Access Repository
 */
import { ClassroomNote, CreateNoteDTO, UpdateNoteDTO, NoteFilterQuery } from './types.js';
import crypto from 'crypto';

export class ClassroomNotesRepository {
  private static instance: ClassroomNotesRepository;
  private notes: Map<string, ClassroomNote> = new Map();

  private constructor() {}

  public static getInstance(): ClassroomNotesRepository {
    if (!ClassroomNotesRepository.instance) {
      ClassroomNotesRepository.instance = new ClassroomNotesRepository();
    }
    return ClassroomNotesRepository.instance;
  }

  public async createNote(data: CreateNoteDTO, teacherId: string): Promise<ClassroomNote> {
    const noteId = `note-${crypto.randomUUID()}`;
    const newNote: ClassroomNote = {
      id: noteId,
      title: data.title,
      description: data.description,
      classId: data.classId,
      sectionId: data.sectionId,
      subjectId: data.subjectId,
      teacherId,
      date: data.date,
      attachments: data.attachments || [],
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    this.notes.set(noteId, newNote);
    return newNote;
  }

  public async getNoteById(id: string): Promise<ClassroomNote | null> {
    const note = this.notes.get(id);
    if (!note || note.isDeleted) return null;
    return note;
  }

  public async updateNote(id: string, data: UpdateNoteDTO): Promise<ClassroomNote | null> {
    const note = await this.getNoteById(id);
    if (!note) return null;

    const updatedNote = {
      ...note,
      ...data,
      updatedAt: new Date().toISOString()
    };
    
    this.notes.set(id, updatedNote);
    return updatedNote;
  }

  public async deleteNote(id: string): Promise<boolean> {
    const note = await this.getNoteById(id);
    if (!note) return false;

    note.isDeleted = true;
    note.updatedAt = new Date().toISOString();
    this.notes.set(id, note);
    return true;
  }

  public async listNotes(query: NoteFilterQuery): Promise<ClassroomNote[]> {
    let result = Array.from(this.notes.values()).filter(n => !n.isDeleted);

    if (query.classId) result = result.filter(n => n.classId === query.classId);
    if (query.sectionId) result = result.filter(n => n.sectionId === query.sectionId);
    if (query.subjectId) result = result.filter(n => n.subjectId === query.subjectId);
    if (query.teacherId) result = result.filter(n => n.teacherId === query.teacherId);
    if (query.dateFrom) result = result.filter(n => n.date >= query.dateFrom!);
    if (query.dateTo) result = result.filter(n => n.date <= query.dateTo!);
    
    if (query.searchTerm) {
      const search = query.searchTerm.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(search) || 
        (n.description && n.description.toLowerCase().includes(search))
      );
    }

    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}

export const notesRepository = ClassroomNotesRepository.getInstance();
