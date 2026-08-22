export interface TimetableEntry {
  id: string;
  schoolId: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  dayOfWeek: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  period: number;
  startTime?: string;
  endTime?: string;
  room?: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface CreateTimetableEntryDTO {
  academicYearId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  dayOfWeek: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  period: number;
  startTime?: string;
  endTime?: string;
  room?: string;
}

export interface UpdateTimetableEntryDTO {
  subjectId?: string;
  teacherId?: string;
  dayOfWeek?: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  period?: number;
  startTime?: string;
  endTime?: string;
  room?: string;
  reason: string;
}
