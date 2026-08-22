/**
 * @file Notifications Repository
 */
import { Notification, NotificationPreference, NotificationType, CreateNotificationDTO, DeliveryChannel } from './types.js';

export class NotificationRepository {
  private static instance: NotificationRepository;
  private notifications: Map<string, Notification> = new Map();
  private preferences: Map<string, NotificationPreference> = new Map();

  private constructor() {
    this.seed();
  }

  public static getInstance(): NotificationRepository {
    if (!NotificationRepository.instance) {
      NotificationRepository.instance = new NotificationRepository();
    }
    return NotificationRepository.instance;
  }

  private seed() {
    // Seed initial notifications for Oakridge personas
    this.createNotification({
      userId: 'usr-stu-01',
      schoolId: 'sch-oakridge-001',
      type: 'ASSIGNMENT_CREATED',
      title: 'New Assignment: Limits & Derivatives Practice',
      message: 'Mrs. Ananya Sen posted a new homework assignment due on next Monday.',
      actionUrl: '/assignments'
    });
    this.createNotification({
      userId: 'usr-stu-01',
      schoolId: 'sch-oakridge-001',
      type: 'MESSAGE_RECEIVED',
      title: 'New Message in Class 10-A Study Circle',
      message: 'New solutions and question papers posted in group chat.',
      actionUrl: '/messaging'
    });
    this.createNotification({
      userId: 'usr-stu-01',
      schoolId: 'sch-oakridge-001',
      type: 'ANNOUNCEMENT_PUBLISHED',
      title: 'Oakridge Science & Innovation Exhibition 2026',
      message: 'Annual exhibition entries and project registrations are now open.',
      actionUrl: '/announcements'
    });
    this.createNotification({
      userId: 'usr-tch-01',
      schoolId: 'sch-oakridge-001',
      type: 'ASSIGNMENT_SUBMITTED',
      title: 'New Homework Submission',
      message: 'Aarav Kumar turned in assignment "Limits & Derivatives Practice".',
      actionUrl: '/assignments'
    });
    this.createNotification({
      userId: 'usr-tch-01',
      schoolId: 'sch-oakridge-001',
      type: 'MESSAGE_RECEIVED',
      title: 'New Message in Faculty Coordination',
      message: 'Dr. Sharma shared moderation guidelines for Term 2.',
      actionUrl: '/messaging'
    });
    this.createNotification({
      userId: 'usr-par-01',
      schoolId: 'sch-oakridge-001',
      type: 'ASSIGNMENT_EVALUATED',
      title: 'Assignment Graded: Science Experiment Report',
      message: 'Aarav received Grade A1 (48/50) in Science laboratory coursework.',
      actionUrl: '/assignments'
    });
    this.createNotification({
      userId: 'usr-par-01',
      schoolId: 'sch-oakridge-001',
      type: 'ANNOUNCEMENT_PUBLISHED',
      title: 'Parent-Teacher Consultation Schedule',
      message: 'Term 2 consultation meeting slots are now open for booking.',
      actionUrl: '/announcements'
    });
    this.createNotification({
      userId: 'usr-admin-01',
      schoolId: 'sch-oakridge-001',
      type: 'SYSTEM_ALERT',
      title: 'Automated Academic Schedule Audit',
      message: 'Timetable conflict verification completed with 0 errors.',
      actionUrl: '/timetable'
    });
  }

  public async getNotificationsForUser(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async getUnreadCount(userId: string): Promise<number> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId && !n.isRead).length;
  }

  public async createNotification(dto: CreateNotificationDTO): Promise<Notification> {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const notification: Notification = {
      id,
      ...dto,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.notifications.set(id, notification);
    return notification;
  }

  public async markAsRead(id: string, userId: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification && notification.userId === userId) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }

  public async markAllAsRead(userId: string): Promise<void> {
    for (const notification of this.notifications.values()) {
      if (notification.userId === userId && !notification.isRead) {
        notification.isRead = true;
        this.notifications.set(notification.id, notification);
      }
    }
  }

  public async getUserPreferences(userId: string): Promise<NotificationPreference[]> {
    const userPrefs = Array.from(this.preferences.values()).filter(p => p.userId === userId);
    
    // Default preferences if none set
    if (userPrefs.length === 0) {
      const defaultTypes: NotificationType[] = [
        'ASSIGNMENT_CREATED', 
        'ASSIGNMENT_SUBMITTED', 
        'ATTENDANCE_MARKED', 
        'ANNOUNCEMENT_PUBLISHED', 
        'MESSAGE_RECEIVED', 
        'SYSTEM_ALERT'
      ];
      return defaultTypes.map(type => ({
        userId,
        type,
        channels: ['IN_APP', 'EMAIL'] // default channels
      }));
    }
    
    return userPrefs;
  }

  public async updatePreferences(userId: string, prefs: { type: NotificationType; channels: DeliveryChannel[] }[]): Promise<void> {
    // Remove old
    for (const [key, p] of this.preferences.entries()) {
      if (p.userId === userId) this.preferences.delete(key);
    }
    
    // Set new
    prefs.forEach(p => {
      const id = `${userId}_${p.type}`;
      this.preferences.set(id, { userId, type: p.type, channels: p.channels });
    });
  }
}

export const notificationRepository = NotificationRepository.getInstance();
