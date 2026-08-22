import { MessageGroup, GroupMember, Message, CreateGroupDTO, SendMessageDTO } from './types.js';

export class MessagingRepository {
  private static instance: MessagingRepository;
  private groups: Map<string, MessageGroup> = new Map();
  private members: Map<string, GroupMember> = new Map();
  private messages: Map<string, Message> = new Map();

  private constructor() {
    this.seed();
  }

  public static getInstance(): MessagingRepository {
    if (!MessagingRepository.instance) {
      MessagingRepository.instance = new MessagingRepository();
    }
    return MessagingRepository.instance;
  }

  private seed() {
    const now = new Date().toISOString();
    
    // Seed groups
    const g1: MessageGroup = { id: 'grp-faculty', schoolId: 'sch-oakridge-001', name: 'Class 10 Faculty Coordination', description: 'Academic sync and moderation between faculty', type: 'GENERAL', createdBy: 'usr-admin-01', createdAt: now, updatedAt: now, isDeleted: false };
    const g2: MessageGroup = { id: 'grp-10a-study', schoolId: 'sch-oakridge-001', name: 'Class 10-A Science & Math Study Circle', description: 'Subject discussion & doubt clarifications', type: 'CLASS', createdBy: 'usr-tch-01', createdAt: now, updatedAt: now, isDeleted: false };
    const g3: MessageGroup = { id: 'grp-pti-10a', schoolId: 'sch-oakridge-001', name: 'Class 10-A Parent-Teacher Advisory', description: 'Direct communication between teachers and parents', type: 'GENERAL', createdBy: 'usr-tch-01', createdAt: now, updatedAt: now, isDeleted: false };
    
    this.groups.set(g1.id, g1);
    this.groups.set(g2.id, g2);
    this.groups.set(g3.id, g3);

    // Seed members for Faculty Coordination (Admin, Ananya, Vikram)
    this.members.set('gm-1', { id: 'gm-1', groupId: 'grp-faculty', userId: 'usr-admin-01', role: 'ADMIN', joinedAt: now });
    this.members.set('gm-2', { id: 'gm-2', groupId: 'grp-faculty', userId: 'usr-tch-01', role: 'MEMBER', joinedAt: now });
    this.members.set('gm-3', { id: 'gm-3', groupId: 'grp-faculty', userId: 'usr-tch-02', role: 'MEMBER', joinedAt: now });

    // Seed members for Study Circle (Ananya, Vikram, Aarav)
    this.members.set('gm-4', { id: 'gm-4', groupId: 'grp-10a-study', userId: 'usr-tch-01', role: 'ADMIN', joinedAt: now });
    this.members.set('gm-5', { id: 'gm-5', groupId: 'grp-10a-study', userId: 'usr-tch-02', role: 'MEMBER', joinedAt: now });
    this.members.set('gm-6', { id: 'gm-6', groupId: 'grp-10a-study', userId: 'usr-stu-01', role: 'MEMBER', joinedAt: now });

    // Seed members for Parent-Teacher Advisory (Ananya, Admin, Suresh)
    this.members.set('gm-7', { id: 'gm-7', groupId: 'grp-pti-10a', userId: 'usr-tch-01', role: 'ADMIN', joinedAt: now });
    this.members.set('gm-8', { id: 'gm-8', groupId: 'grp-pti-10a', userId: 'usr-admin-01', role: 'MEMBER', joinedAt: now });
    this.members.set('gm-9', { id: 'gm-9', groupId: 'grp-pti-10a', userId: 'usr-par-01', role: 'MEMBER', joinedAt: now });

    // Seed messages
    this.messages.set('msg-1', {
      id: 'msg-1',
      groupId: 'grp-10a-study',
      senderId: 'usr-tch-01',
      content: 'Welcome to Class 10-A Study Circle. Please post any questions related to Chapter 4 Calculus or Physics Optics here!',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      isDeleted: false,
      readBy: ['usr-tch-01', 'usr-stu-01']
    });

    this.messages.set('msg-2', {
      id: 'msg-2',
      groupId: 'grp-10a-study',
      senderId: 'usr-stu-01',
      content: 'Thank you Ma\'am! I have uploaded my practice solutions for the calculus limit proofs.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      isDeleted: false,
      readBy: ['usr-stu-01']
    });

    this.messages.set('msg-3', {
      id: 'msg-3',
      groupId: 'grp-pti-10a',
      senderId: 'usr-tch-01',
      content: 'Greetings parents! Mid-term assessment progress notes have been shared in the portal.',
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      isDeleted: false,
      readBy: ['usr-tch-01', 'usr-par-01']
    });
  }

  public async getGroupsForUser(userId: string): Promise<MessageGroup[]> {
    const userGroups = Array.from(this.members.values()).filter(m => m.userId === userId).map(m => m.groupId);
    return Array.from(this.groups.values()).filter(g => userGroups.includes(g.id) && !g.isDeleted);
  }

  public async getAllGroupsForSchool(schoolId: string): Promise<MessageGroup[]> {
    return Array.from(this.groups.values()).filter(g => g.schoolId === schoolId && !g.isDeleted);
  }

  public async getGroupById(groupId: string): Promise<MessageGroup | null> {
    const g = this.groups.get(groupId);
    return g && !g.isDeleted ? g : null;
  }

  public async createGroup(schoolId: string, createdBy: string, dto: CreateGroupDTO): Promise<MessageGroup> {
    const id = `grp-${Date.now()}`;
    const now = new Date().toISOString();
    const group: MessageGroup = { id, schoolId, name: dto.name, description: dto.description, type: dto.type, createdBy, createdAt: now, updatedAt: now, isDeleted: false };
    this.groups.set(id, group);

    // Add creator as ADMIN
    this.addMember(id, createdBy, 'ADMIN');

    if (dto.memberIds) {
      for (const mId of dto.memberIds) {
        if (mId !== createdBy) this.addMember(id, mId, 'MEMBER');
      }
    }
    return group;
  }

  public async getMembers(groupId: string): Promise<GroupMember[]> {
    return Array.from(this.members.values()).filter(m => m.groupId === groupId);
  }

  public async getMember(groupId: string, userId: string): Promise<GroupMember | null> {
    return Array.from(this.members.values()).find(m => m.groupId === groupId && m.userId === userId) || null;
  }

  public async addMember(groupId: string, userId: string, role: 'ADMIN' | 'MEMBER' = 'MEMBER'): Promise<GroupMember> {
    const existing = await this.getMember(groupId, userId);
    if (existing) return existing;

    const id = `gm-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const member: GroupMember = { id, groupId, userId, role, joinedAt: new Date().toISOString() };
    this.members.set(id, member);
    return member;
  }

  public async removeMember(groupId: string, userId: string): Promise<void> {
    const member = await this.getMember(groupId, userId);
    if (member) this.members.delete(member.id);
  }

  public async getMessages(groupId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.groupId === groupId && !m.isDeleted)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  public async sendMessage(groupId: string, senderId: string, dto: SendMessageDTO): Promise<Message> {
    const id = `msg-${Date.now()}`;
    const now = new Date().toISOString();
    const msg: Message = { id, groupId, senderId, content: dto.content, attachments: dto.attachments, createdAt: now, updatedAt: now, isDeleted: false, readBy: [senderId] };
    this.messages.set(id, msg);
    return msg;
  }

  public async markMessageAsRead(messageId: string, userId: string): Promise<void> {
    const msg = this.messages.get(messageId);
    if (msg && !msg.readBy.includes(userId)) {
      msg.readBy.push(userId);
      this.messages.set(messageId, msg);
    }
  }
}

export const messagingRepository = MessagingRepository.getInstance();
