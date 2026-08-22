import { messagingRepository } from './repository.js';
import { CreateGroupDTO, SendMessageDTO, MessageGroup, Message, GroupMember } from './types.js';
import { notificationService } from '../notifications/service.js';
import { RecipientResolver } from '../notifications/recipientResolver.js';

export class MessagingService {
  public async getGroupsForUser(user: any): Promise<MessageGroup[]> {
    if (user?.roleCode === 'SUPER_ADMIN' || user?.roleCode === 'SCHOOL_ADMIN') {
      const schoolGroups = await messagingRepository.getAllGroupsForSchool(user?.schoolId || 'sch-oakridge-001');
      if (schoolGroups.length > 0) return schoolGroups;
    }
    return messagingRepository.getGroupsForUser(user?.userId || 'usr-admin-01');
  }

  public async getGroupDetails(groupId: string, user: any): Promise<{ group: MessageGroup; members: GroupMember[] }> {
    const group = await messagingRepository.getGroupById(groupId);
    if (!group) throw Object.assign(new Error('Group not found'), { statusCode: 404 });
    if (group.schoolId !== user.schoolId) throw Object.assign(new Error('Group not found'), { statusCode: 404 });

    const member = await messagingRepository.getMember(groupId, user.userId);
    if (!member && !['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to view this group'), { statusCode: 403 });
    }

    const members = await messagingRepository.getMembers(groupId);
    return { group, members };
  }

  public async createGroup(user: any, dto: CreateGroupDTO): Promise<MessageGroup> {
    if (dto.type === 'CLASS' || dto.type === 'SUBJECT') {
      if (!['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER'].includes(user.roleCode)) {
        throw Object.assign(new Error(`Unauthorized to create ${dto.type} groups`), { statusCode: 403 });
      }
    }
    return messagingRepository.createGroup(user.schoolId, user.userId, dto);
  }

  public async addMember(groupId: string, user: any, memberId: string): Promise<GroupMember> {
    const group = await messagingRepository.getGroupById(groupId);
    if (!group) throw Object.assign(new Error('Group not found'), { statusCode: 404 });

    const requesterMember = await messagingRepository.getMember(groupId, user.userId);
    const isAdmin = ['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode);

    if (!isAdmin && (!requesterMember || requesterMember.role !== 'ADMIN')) {
      throw Object.assign(new Error('Only group admins can add members'), { statusCode: 403 });
    }

    return messagingRepository.addMember(groupId, memberId, 'MEMBER');
  }

  public async removeMember(groupId: string, user: any, memberId: string): Promise<void> {
    const group = await messagingRepository.getGroupById(groupId);
    if (!group) throw Object.assign(new Error('Group not found'), { statusCode: 404 });

    const requesterMember = await messagingRepository.getMember(groupId, user.userId);
    const isAdmin = ['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode);

    if (!isAdmin && (!requesterMember || requesterMember.role !== 'ADMIN') && user.userId !== memberId) {
      throw Object.assign(new Error('Unauthorized to remove this member'), { statusCode: 403 });
    }

    await messagingRepository.removeMember(groupId, memberId);
  }

  public async getMessages(groupId: string, user: any): Promise<Message[]> {
    const member = await messagingRepository.getMember(groupId, user.userId);
    if (!member && !['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.roleCode)) {
      throw Object.assign(new Error('Unauthorized to view messages'), { statusCode: 403 });
    }

    return messagingRepository.getMessages(groupId);
  }

  public async sendMessage(groupId: string, user: any, dto: SendMessageDTO): Promise<Message> {
    const member = await messagingRepository.getMember(groupId, user.userId);
    if (!member) {
      throw Object.assign(new Error('You must be a member of the group to send messages'), { statusCode: 403 });
    }
    
    if (!dto.content && (!dto.attachments || dto.attachments.length === 0)) {
      throw Object.assign(new Error('Message must have content or attachments'), { statusCode: 400 });
    }

    const msg = await messagingRepository.sendMessage(groupId, user.userId, dto);
    
    // Notify other group members
    try {
      const group = await messagingRepository.getGroupById(groupId);
      const recipients = await RecipientResolver.resolveForGroupMessage(groupId, user.userId);
      for (const recipientId of recipients) {
        await notificationService.sendNotification({
          userId: recipientId,
          schoolId: user.schoolId,
          type: 'MESSAGE_RECEIVED',
          title: `New message in ${group?.name || 'Group'}`,
          message: dto.content ? dto.content.substring(0, 100) : 'Sent an attachment',
        });
      }
    } catch (error) {
      console.error('Error sending message notifications:', error);
    }
    
    return msg;
  }

  public async markMessageAsRead(groupId: string, messageId: string, user: any): Promise<void> {
    const member = await messagingRepository.getMember(groupId, user.userId);
    if (!member) {
      throw Object.assign(new Error('You must be a member of the group'), { statusCode: 403 });
    }
    await messagingRepository.markMessageAsRead(messageId, user.userId);
  }
}

export const messagingService = new MessagingService();
