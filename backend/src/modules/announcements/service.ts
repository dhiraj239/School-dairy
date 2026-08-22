import { announcementRepository } from './repository.js';
import { CreateAnnouncementDTO, UpdateAnnouncementDTO, Announcement } from './types.js';
import { structureRepository } from '../structure/repository.js';
import { notificationService } from '../notifications/service.js';
import { RecipientResolver } from '../notifications/recipientResolver.js';

export class AnnouncementService {
  public async getAnnouncementsForUser(user: any, filters?: any): Promise<Announcement[]> {
    const schoolId = user?.schoolId || 'sch-oakridge-001';
    const allAnnouncements = await announcementRepository.getAnnouncements(schoolId, filters);
    
    if (user?.roleCode === 'SUPER_ADMIN' || user?.roleCode === 'SCHOOL_ADMIN') {
      return allAnnouncements;
    }

    const hasOverlap = (arr1?: string[], arr2?: string[]) => {
      if (!arr1 || !arr2) return false;
      return arr1.some(item => arr2.includes(item));
    };

    let userMappedRole = 'OTHER';
    if (user?.roleCode === 'STUDENT') userMappedRole = 'STUDENT';
    if (user?.roleCode === 'PARENT') userMappedRole = 'PARENT';
    if (user?.roleCode === 'CLASS_TEACHER' || user?.roleCode === 'SUBJECT_TEACHER' || user?.roleCode === 'TEACHER') userMappedRole = 'TEACHER';

    let relevantClassIds: string[] = [];
    
    if (user?.roleCode === 'STUDENT') {
      const student = (await structureRepository.getStudentByUserId(user.userId)) || (await structureRepository.getStudentById(user.userId));
      if (student?.currentClassId) {
        relevantClassIds.push(student.currentClassId);
      } else {
        relevantClassIds.push('cls-oak-10');
      }
    } else if (user?.roleCode === 'PARENT') {
      const links = await structureRepository.getParentStudentLinksByParentId(user.userId);
      for (const link of links) {
        const student = await structureRepository.getStudentById(link.studentId);
        if (student?.currentClassId) relevantClassIds.push(student.currentClassId);
      }
      if (relevantClassIds.length === 0) {
        relevantClassIds.push('cls-oak-10');
      }
    } else if (user?.roleCode === 'CLASS_TEACHER' || user?.roleCode === 'SUBJECT_TEACHER' || user?.roleCode === 'TEACHER') {
      const teachers = await structureRepository.getTeachers(schoolId);
      const teacher = teachers.find((t: any) => t.userId === user.userId || t.id === user.userId);
      const teacherId = teacher ? teacher.id : user.userId;
      const assignments = await structureRepository.getTeacherAssignments({ schoolId, teacherId });
      relevantClassIds = assignments.map((a: any) => a.classId).filter(Boolean);
      if (relevantClassIds.length === 0) relevantClassIds.push('cls-oak-10');
    }

    return allAnnouncements.filter(a => {
      if (a.scope === 'SCHOOL') return true;
      if (a.scope === 'ROLE' && a.targetRoles?.includes(userMappedRole as any)) return true;
      if (a.scope === 'CLASS' && (hasOverlap(a.targetClassIds, relevantClassIds) || !a.targetClassIds || a.targetClassIds.length === 0)) return true;
      return false;
    });
  }

  public async createAnnouncement(user: any, dto: CreateAnnouncementDTO): Promise<Announcement> {
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN' && user.roleCode !== 'CLASS_TEACHER') {
      throw Object.assign(new Error('Unauthorized to create announcements'), { statusCode: 403 });
    }

    if (user.roleCode === 'CLASS_TEACHER') {
      if (dto.scope !== 'CLASS') {
        throw Object.assign(new Error('Teachers can only create class-specific announcements'), { statusCode: 403 });
      }
      const assignments = await structureRepository.getTeacherAssignments({ schoolId: user.schoolId, teacherId: user.userId });
      const assignedClassIds = assignments.map((a: any) => a.classId);
      const valid = dto.targetClassIds?.every(id => assignedClassIds.includes(id));
      if (!valid) {
        throw Object.assign(new Error('You can only create announcements for classes you are assigned to'), { statusCode: 403 });
      }
    }

    const announcement = await announcementRepository.createAnnouncement(user.schoolId, user.userId, dto);
    
    // Notify recipients
    try {
      const recipients = await RecipientResolver.resolveForAnnouncement(announcement);
      for (const recipientId of recipients) {
        if (recipientId === user.userId) continue; // Don't notify the creator
        await notificationService.sendNotification({
          userId: recipientId,
          schoolId: user.schoolId,
          type: 'ANNOUNCEMENT_PUBLISHED',
          title: `New Announcement: ${announcement.title}`,
          message: announcement.content.substring(0, 100) + (announcement.content.length > 100 ? '...' : ''),
        });
      }
    } catch (error) {
      console.error('Error sending announcement notifications:', error);
    }

    return announcement;
  }

  public async updateAnnouncement(id: string, user: any, dto: UpdateAnnouncementDTO): Promise<Announcement> {
    const existing = await announcementRepository.getAnnouncementById(id);
    if (!existing) {
      throw Object.assign(new Error('Announcement not found'), { statusCode: 404 });
    }

    if (existing.createdBy !== user.userId && !['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to edit this announcement'), { statusCode: 403 });
    }

    const updated = await announcementRepository.updateAnnouncement(id, dto);
    return updated!;
  }

  public async deleteAnnouncement(id: string, user: any): Promise<void> {
    const existing = await announcementRepository.getAnnouncementById(id);
    if (!existing) {
      throw Object.assign(new Error('Announcement not found'), { statusCode: 404 });
    }

    if (existing.createdBy !== user.userId && !['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to delete this announcement'), { statusCode: 403 });
    }

    await announcementRepository.deleteAnnouncement(id);
  }

  public async markAsRead(id: string, user: any): Promise<void> {
    const existing = await announcementRepository.getAnnouncementById(id);
    if (!existing) {
      throw Object.assign(new Error('Announcement not found'), { statusCode: 404 });
    }
    await announcementRepository.markAsRead(id, user.userId);
  }

  public async getReadStatuses(user: any): Promise<string[]> {
    const statuses = await announcementRepository.getReadStatuses(user.userId);
    return statuses.map((s: any) => s.announcementId);
  }
}

export const announcementService = new AnnouncementService();
