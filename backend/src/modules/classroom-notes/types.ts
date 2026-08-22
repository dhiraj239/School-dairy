/**
 * @file Classroom Notes Types
 */

export interface ClassroomNote {
  id: string;
  title: string;
  description?: string;
  classId: string;
  sectionId?: string;
  subjectId: string;
  teacherId: string;
  date: string;
  attachments: string[]; // File IDs
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteDTO {
  title: string;
  description?: string;
  classId: string;
  sectionId?: string;
  subjectId: string;
  date: string;
  attachments?: string[];
}

export interface UpdateNoteDTO {
  title?: string;
  description?: string;
  attachments?: string[];
}

export interface NoteFilterQuery {
  classId?: string;
  sectionId?: string;
  subjectId?: string;
  teacherId?: string;
  dateFrom?: string;
  dateTo?: string;
  searchTerm?: string;
}
