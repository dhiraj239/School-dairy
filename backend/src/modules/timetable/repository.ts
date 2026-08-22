import { TimetableEntry, CreateTimetableEntryDTO, UpdateTimetableEntryDTO } from './types.js';
import crypto from 'crypto';

export class TimetableRepository {
  private static instance: TimetableRepository;
  private entries: Map<string, TimetableEntry> = new Map();

  private constructor() {
    this.seedData();
  }

  public static getInstance(): TimetableRepository {
    if (!TimetableRepository.instance) {
      TimetableRepository.instance = new TimetableRepository();
    }
    return TimetableRepository.instance;
  }

  private seedData() {
    const days: ('MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY')[] = [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
    ];

    const periodDefs = [
      { period: 1, startTime: '08:00', endTime: '08:45', subjectId: 'sbj-oak-10-math', teacherId: 'tch-ananya-01', room: 'Room 201' },
      { period: 2, startTime: '08:45', endTime: '09:30', subjectId: 'sbj-oak-10-sci', teacherId: 'tch-vikram-02', room: 'Science Lab A' },
      { period: 3, startTime: '09:45', endTime: '10:30', subjectId: 'sbj-oak-10-eng', teacherId: 'tch-ananya-01', room: 'Room 201' },
      { period: 4, startTime: '10:30', endTime: '11:15', subjectId: 'sbj-oak-10-soc', teacherId: 'tch-vikram-02', room: 'Room 201' },
      { period: 5, startTime: '11:30', endTime: '12:15', subjectId: 'sbj-oak-10-comp', teacherId: 'tch-vikram-02', room: 'Computer Lab' },
    ];

    let count = 1;
    for (const day of days) {
      for (const p of periodDefs) {
        const entry: TimetableEntry = {
          id: `tt-${count++}`,
          schoolId: 'sch-oakridge-001',
          academicYearId: 'ay-oakridge-2025',
          classId: 'cls-oak-10',
          sectionId: 'sec-oak-10a',
          subjectId: p.subjectId,
          teacherId: p.teacherId,
          dayOfWeek: day,
          period: p.period,
          startTime: p.startTime,
          endTime: p.endTime,
          room: p.room,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isDeleted: false,
        };
        this.entries.set(entry.id, entry);
      }
    }
  }

  public async getEntries(filters: {
    schoolId: string;
    classId?: string;
    sectionId?: string;
    teacherId?: string;
    dayOfWeek?: string;
    academicYearId?: string;
  }): Promise<TimetableEntry[]> {
    return Array.from(this.entries.values()).filter(entry => {
      if (entry.isDeleted) return false;
      if (entry.schoolId !== filters.schoolId) return false;
      if (filters.academicYearId && entry.academicYearId !== filters.academicYearId) return false;
      if (filters.classId && entry.classId !== filters.classId) return false;
      if (filters.sectionId && entry.sectionId !== filters.sectionId) return false;
      if (filters.teacherId && entry.teacherId !== filters.teacherId) return false;
      if (filters.dayOfWeek && entry.dayOfWeek !== filters.dayOfWeek) return false;
      return true;
    });
  }

  public async getEntryById(id: string): Promise<TimetableEntry | null> {
    const entry = this.entries.get(id);
    return entry && !entry.isDeleted ? entry : null;
  }

  public async createEntry(schoolId: string, data: CreateTimetableEntryDTO): Promise<TimetableEntry> {
    const id = `tt-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const newEntry: TimetableEntry = {
      id,
      schoolId,
      ...data,
      createdAt: now,
      updatedAt: now,
      isDeleted: false
    };
    this.entries.set(id, newEntry);
    return newEntry;
  }

  public async updateEntry(id: string, data: UpdateTimetableEntryDTO): Promise<TimetableEntry | null> {
    const entry = await this.getEntryById(id);
    if (!entry) return null;

    const updated = {
      ...entry,
      ...data,
      updatedAt: new Date().toISOString()
    };
    this.entries.set(id, updated);
    return updated;
  }

  public async deleteEntry(id: string): Promise<boolean> {
    const entry = await this.getEntryById(id);
    if (!entry) return false;
    entry.isDeleted = true;
    entry.updatedAt = new Date().toISOString();
    this.entries.set(id, entry);
    return true;
  }

  public async checkTeacherConflict(schoolId: string, academicYearId: string, teacherId: string, dayOfWeek: string, period: number, excludeId?: string): Promise<TimetableEntry | null> {
    const entries = Array.from(this.entries.values());
    return entries.find(e => 
      !e.isDeleted &&
      e.schoolId === schoolId &&
      e.academicYearId === academicYearId &&
      e.teacherId === teacherId &&
      e.dayOfWeek === dayOfWeek &&
      e.period === period &&
      e.id !== excludeId
    ) || null;
  }

  public async checkClassConflict(schoolId: string, academicYearId: string, sectionId: string, dayOfWeek: string, period: number, excludeId?: string): Promise<TimetableEntry | null> {
    const entries = Array.from(this.entries.values());
    return entries.find(e => 
      !e.isDeleted &&
      e.schoolId === schoolId &&
      e.academicYearId === academicYearId &&
      e.sectionId === sectionId &&
      e.dayOfWeek === dayOfWeek &&
      e.period === period &&
      e.id !== excludeId
    ) || null;
  }
}

export const timetableRepository = TimetableRepository.getInstance();
