/**
 * @file Recipient Resolver
 */

import { authRepository } from '../auth/repository.js';
import { structureRepository } from '../structure/repository.js';
import { messagingRepository } from '../messaging/repository.js';
import { Announcement } from '../announcements/types.js';

export class RecipientResolver {
  /**
   * Resolves recipients for an announcement
   */
  public static async resolveForAnnouncement(announcement: Announcement): Promise<string[]> {
    const allUsers = await authRepository.getAllUsers();
    
    // Filter users in the same school
    const schoolUsers = allUsers.filter(u => u.schoolId === announcement.schoolId && u.isActive);
    
    const recipients = new Set<string>();

    for (const user of schoolUsers) {
      if (announcement.scope === 'SCHOOL') {
        recipients.add(user.id);
        continue;
      }

      // Map strict role to generic role string
      let mappedRole = 'OTHER';
      if (user.roleCode === 'STUDENT') mappedRole = 'STUDENT';
      if (user.roleCode === 'PARENT') mappedRole = 'PARENT';
      if (user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER') mappedRole = 'TEACHER';
      if (user.roleCode === 'SCHOOL_ADMIN' || user.roleCode === 'SUPER_ADMIN') mappedRole = 'ADMIN';

      if (announcement.scope === 'ROLE') {
        if (announcement.targetRoles?.includes(mappedRole as any)) {
          recipients.add(user.id);
        }
        continue;
      }

      if (announcement.scope === 'CLASS' && announcement.targetClassIds) {
        if (user.roleCode === 'STUDENT') {
          const student = await structureRepository.getStudentByUserId(user.id);
          if (student?.currentClassId && announcement.targetClassIds.includes(student.currentClassId)) {
            recipients.add(user.id);
          }
        } else if (user.roleCode === 'PARENT') {
          // Check if parent has any child in the target classes
          const parent: any = await structureRepository.getParentByUserId(user.id);
          if (parent?.linkedStudents) {
             for (const link of parent.linkedStudents) {
               const student = await structureRepository.getStudentById(link.studentId);
               if (student?.currentClassId && announcement.targetClassIds!.includes(student.currentClassId)) {
                 recipients.add(user.id);
                 break;
               }
             }
          }
        } else if (user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER') {
          const assignments = await structureRepository.getTeacherAssignments({ schoolId: user.schoolId, teacherId: user.id });
          const assignedClassIds = assignments.map((a: any) => a.classId).filter(Boolean);
          const hasOverlap = assignedClassIds.some((id: string) => announcement.targetClassIds!.includes(id));
          if (hasOverlap) {
            recipients.add(user.id);
          }
        }
      }
    }

    return Array.from(recipients);
  }

  /**
   * Resolves recipients for a message in a group
   */
  public static async resolveForGroupMessage(groupId: string, senderId: string): Promise<string[]> {
    const members = await messagingRepository.getMembers(groupId);
    // Notify all members except the sender
    return members
      .filter(m => m.userId !== senderId)
      .map(m => m.userId);
  }
}
