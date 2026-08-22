/**
 * @file Notifications Service
 */
import { notificationRepository } from './repository.js';
import { CreateNotificationDTO, Notification, NotificationPreference } from './types.js';

export class NotificationService {
  public async getNotifications(user: any): Promise<Notification[]> {
    return notificationRepository.getNotificationsForUser(user.id || user.userId);
  }

  public async getUnreadCount(user: any): Promise<number> {
    return notificationRepository.getUnreadCount(user.id || user.userId);
  }

  public async markAsRead(id: string, user: any): Promise<void> {
    await notificationRepository.markAsRead(id, user.id || user.userId);
  }

  public async markAllAsRead(user: any): Promise<void> {
    await notificationRepository.markAllAsRead(user.id || user.userId);
  }

  public async getPreferences(user: any): Promise<NotificationPreference[]> {
    return notificationRepository.getUserPreferences(user.id || user.userId);
  }

  public async updatePreferences(user: any, dto: any): Promise<void> {
    if (!dto.preferences || !Array.isArray(dto.preferences)) {
      throw Object.assign(new Error('Invalid preferences format'), { statusCode: 400 });
    }
    await notificationRepository.updatePreferences(user.id || user.userId, dto.preferences);
  }

  // Centralized method to be called by other modules (mock background processor)
  public async sendNotification(dto: CreateNotificationDTO): Promise<void> {
    const prefs = await notificationRepository.getUserPreferences(dto.userId);
    const prefForType = prefs.find(p => p.type === dto.type);
    
    const channels = prefForType ? prefForType.channels : ['IN_APP']; // fallback

    // If IN_APP is enabled, create the record
    if (channels.includes('IN_APP')) {
      await notificationRepository.createNotification(dto);
    }

    // If EMAIL is enabled, mock sending email
    if (channels.includes('EMAIL')) {
      console.log(`[Notification Service] Mock sending email to user ${dto.userId}: ${dto.title}`);
      // Log for audit
    }

    // If PUSH is enabled, mock sending push
    if (channels.includes('PUSH')) {
      console.log(`[Notification Service] Mock sending push to user ${dto.userId}: ${dto.title}`);
      // Log for audit
    }
  }
}

export const notificationService = new NotificationService();
