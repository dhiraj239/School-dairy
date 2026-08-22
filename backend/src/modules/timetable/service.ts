import { TimetableRepository } from './repository.js';
import { CreateTimetableEntryDTO, UpdateTimetableEntryDTO, TimetableEntry } from './types.js';
import { StructureRepository } from '../structure/repository.js'; 
import { authRepository } from '../auth/repository.js';

export class TimetableService {
  private repo = TimetableRepository.getInstance();
  private structureRepo = (StructureRepository as any).getInstance();

  public async getTimetable(filters: any, user: any): Promise<TimetableEntry[]> {
    let queryFilters: any = { schoolId: user?.schoolId || 'sch-oakridge-001' };

    if (user?.roleCode === 'STUDENT') {
      const student = (await this.structureRepo.getStudentByUserId(user.userId)) || (await this.structureRepo.getStudentById(user.userId));
      if (!student) {
        queryFilters.sectionId = 'sec-oak-10a';
      } else {
        queryFilters.sectionId = student.currentSectionId || 'sec-oak-10a';
      }
    } else if (user?.roleCode === 'PARENT') {
      let studentId = filters.studentId;
      if (!studentId) {
        const links = await this.structureRepo.getParentStudentLinksByParentId(user.userId);
        if (links.length > 0) studentId = links[0].studentId;
      }
      const student = studentId ? ((await this.structureRepo.getStudentById(studentId)) || (await this.structureRepo.getStudentByUserId(studentId))) : null;
      if (student && student.currentSectionId) {
        queryFilters.sectionId = student.currentSectionId;
      } else {
        queryFilters.sectionId = 'sec-oak-10a';
      }
    } else if (user?.roleCode === 'CLASS_TEACHER' || user?.roleCode === 'SUBJECT_TEACHER' || user?.roleCode === 'TEACHER') {
      queryFilters = { ...queryFilters, ...filters };
    } else {
      // Admins
      queryFilters = { ...queryFilters, ...filters };
    }

    return this.repo.getEntries(queryFilters);
  }

  public async createTimetableEntry(data: CreateTimetableEntryDTO, user: any): Promise<TimetableEntry> {
    if (!['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to create timetable entries'), { statusCode: 403 });
    }

    const { schoolId } = user;
    
    // Check conflicts
    const teacherConflict = await this.repo.checkTeacherConflict(schoolId, data.academicYearId, data.teacherId, data.dayOfWeek, data.period);
    if (teacherConflict) {
      throw Object.assign(new Error(`Teacher is already booked for period ${data.period} on ${data.dayOfWeek} in class/section ${teacherConflict.classId}/${teacherConflict.sectionId}`), { statusCode: 409 });
    }

    const classConflict = await this.repo.checkClassConflict(schoolId, data.academicYearId, data.sectionId, data.dayOfWeek, data.period);
    if (classConflict) {
      throw Object.assign(new Error(`Class section already has a subject scheduled for period ${data.period} on ${data.dayOfWeek}`), { statusCode: 409 });
    }

    const entry = await this.repo.createEntry(schoolId, data);
    
    return entry;
  }

  public async updateTimetableEntry(id: string, data: UpdateTimetableEntryDTO, user: any): Promise<TimetableEntry> {
    if (!['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to update timetable entries'), { statusCode: 403 });
    }

    const entry = await this.repo.getEntryById(id);
    if (!entry) throw Object.assign(new Error('Timetable entry not found'), { statusCode: 404 });

    const newTeacherId = data.teacherId || entry.teacherId;
    const newDay = data.dayOfWeek || entry.dayOfWeek;
    const newPeriod = data.period || entry.period;

    if (data.teacherId || data.dayOfWeek || data.period) {
      const teacherConflict = await this.repo.checkTeacherConflict(user.schoolId, entry.academicYearId, newTeacherId, newDay, newPeriod, id);
      if (teacherConflict) {
        throw Object.assign(new Error(`Teacher is already booked for period ${newPeriod} on ${newDay}`), { statusCode: 409 });
      }

      const classConflict = await this.repo.checkClassConflict(user.schoolId, entry.academicYearId, entry.sectionId, newDay, newPeriod, id);
      if (classConflict) {
        throw Object.assign(new Error(`Class section already has a subject scheduled for period ${newPeriod} on ${newDay}`), { statusCode: 409 });
      }
    }

    const updated = await this.repo.updateEntry(id, data);
    return updated!;
  }

  public async deleteTimetableEntry(id: string, user: any): Promise<void> {
    if (!['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to delete timetable entries'), { statusCode: 403 });
    }

    const success = await this.repo.deleteEntry(id);
    if (!success) throw Object.assign(new Error('Timetable entry not found'), { statusCode: 404 });
  }
}

export const timetableService = new TimetableService();
