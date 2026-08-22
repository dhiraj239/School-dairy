import { Announcement, CreateAnnouncementDTO, UpdateAnnouncementDTO, AnnouncementReadStatus } from './types.js';

export class AnnouncementRepository {
  private static instance: AnnouncementRepository;
  private announcements: Map<string, Announcement> = new Map();
  private readStatuses: Map<string, AnnouncementReadStatus> = new Map();

  private constructor() {
    this.seed();
  }

  public static getInstance(): AnnouncementRepository {
    if (!AnnouncementRepository.instance) {
      AnnouncementRepository.instance = new AnnouncementRepository();
    }
    return AnnouncementRepository.instance;
  }

  private seed() {
    const now = new Date().toISOString();
    const seedAnnouncements: Announcement[] = [
      {
        id: 'ann-1',
        schoolId: 'sch-oakridge-001',
        title: 'Oakridge Annual Science & Innovation Exhibition 2026',
        content: 'We are thrilled to invite all students, teachers, and parents to the 2026 Innovation Fair on Friday in the Main Auditorium.',
        scope: 'SCHOOL',
        category: 'EVENT',
        priority: 'HIGH',
        startDate: now,
        createdBy: 'usr-admin-01',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        isDeleted: false,
      },
      {
        id: 'ann-2',
        schoolId: 'sch-oakridge-001',
        title: 'Class 10-A Mathematics Term Exam Strategy & Doubt Session',
        content: 'Special doubt resolution and board exam preparation class scheduled for Friday period 5.',
        scope: 'CLASS',
        targetClassIds: ['cls-oak-10'],
        category: 'ACADEMIC',
        priority: 'MEDIUM',
        startDate: now,
        createdBy: 'usr-tch-01',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        isDeleted: false,
      },
      {
        id: 'ann-3',
        schoolId: 'sch-oakridge-001',
        title: 'Faculty & Administrative Coordination Briefing',
        content: 'Mandatory staff assembly regarding mid-term assessment schedules and internal moderation.',
        scope: 'ROLE',
        targetRoles: ['TEACHER', 'ADMIN'],
        category: 'URGENT',
        priority: 'URGENT',
        startDate: now,
        createdBy: 'usr-admin-01',
        createdAt: now,
        updatedAt: now,
        isDeleted: false,
      },
      {
        id: 'ann-4',
        schoolId: 'sch-oakridge-001',
        title: 'Parent-Teacher Interaction (PTI) Meeting Schedule',
        content: 'Parent-Teacher consultations for Term 2 performance review are open for slot booking via portal.',
        scope: 'ROLE',
        targetRoles: ['PARENT', 'TEACHER'],
        category: 'EVENT',
        priority: 'HIGH',
        startDate: now,
        createdBy: 'usr-admin-01',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        isDeleted: false,
      },
    ];
    seedAnnouncements.forEach((a) => this.announcements.set(a.id, a));
  }

  public async getAnnouncements(schoolId: string, filter?: any): Promise<Announcement[]> {
    let results = Array.from(this.announcements.values()).filter(a => a.schoolId === schoolId && !a.isDeleted);
    
    if (filter?.category) {
      results = results.filter(a => a.category === filter.category);
    }
    if (filter?.priority) {
      results = results.filter(a => a.priority === filter.priority);
    }
    if (filter?.scope) {
      results = results.filter(a => a.scope === filter.scope);
    }
    
    return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async getAnnouncementById(id: string): Promise<Announcement | null> {
    const a = this.announcements.get(id);
    return (a && !a.isDeleted) ? a : null;
  }

  public async createAnnouncement(schoolId: string, userId: string, dto: CreateAnnouncementDTO): Promise<Announcement> {
    const id = `ann-${Date.now()}`;
    const now = new Date().toISOString();
    const announcement: Announcement = {
      id,
      schoolId,
      ...dto,
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
      isDeleted: false
    };
    this.announcements.set(id, announcement);
    return announcement;
  }

  public async updateAnnouncement(id: string, dto: UpdateAnnouncementDTO): Promise<Announcement | null> {
    const existing = await this.getAnnouncementById(id);
    if (!existing) return null;
    const updated = { ...existing, ...dto, updatedAt: new Date().toISOString() };
    this.announcements.set(id, updated);
    return updated;
  }

  public async deleteAnnouncement(id: string): Promise<boolean> {
    const existing = await this.getAnnouncementById(id);
    if (!existing) return false;
    existing.isDeleted = true;
    existing.updatedAt = new Date().toISOString();
    this.announcements.set(id, existing);
    return true;
  }

  public async getReadStatuses(userId: string): Promise<AnnouncementReadStatus[]> {
    return Array.from(this.readStatuses.values()).filter(r => r.userId === userId);
  }

  public async markAsRead(announcementId: string, userId: string): Promise<AnnouncementReadStatus> {
    const id = `${userId}_${announcementId}`;
    if (this.readStatuses.has(id)) {
      return this.readStatuses.get(id)!;
    }
    const status: AnnouncementReadStatus = {
      id,
      announcementId,
      userId,
      readAt: new Date().toISOString()
    };
    this.readStatuses.set(id, status);
    return status;
  }
}

export const announcementRepository = AnnouncementRepository.getInstance();
