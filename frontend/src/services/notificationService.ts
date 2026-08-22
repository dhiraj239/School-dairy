import { Notification, NotificationPreference } from '../../../backend/src/modules/notifications/types.js';

const API_URL = '/api/v1/notifications';

export class NotificationService {
  private static getHeaders(): Record<string, string> {
    const token = localStorage.getItem('sd_access_token') || '';
    const userId = localStorage.getItem('x-dev-user-id') || 'usr-admin-01';
    const userRole = localStorage.getItem('x-dev-user-role') || 'SCHOOL_ADMIN';
    const schoolId = localStorage.getItem('x-dev-school-id') || 'sch-oakridge-001';

    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'x-user-id': userId,
      'x-user-role': userRole,
      'x-school-id': schoolId,
    };
  }

  public static async getNotifications(): Promise<Notification[]> {
    const response = await fetch(API_URL, { headers: this.getHeaders() });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch notifications');
    return data.data;
  }

  public static async getUnreadCount(): Promise<number> {
    const response = await fetch(`${API_URL}/unread-count`, { headers: this.getHeaders() });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch unread count');
    return data.data.count;
  }

  public static async markAsRead(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/${id}/read`, {
      method: 'POST',
      headers: this.getHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to mark as read');
  }

  public static async markAllAsRead(): Promise<void> {
    const response = await fetch(`${API_URL}/mark-all-read`, {
      method: 'POST',
      headers: this.getHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to mark all as read');
  }

  public static async getPreferences(): Promise<NotificationPreference[]> {
    const response = await fetch(`${API_URL}/preferences`, { headers: this.getHeaders() });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch preferences');
    return data.data;
  }

  public static async updatePreferences(preferences: { type: string; channels: string[] }[]): Promise<void> {
    const response = await fetch(`${API_URL}/preferences`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify({ preferences })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to update preferences');
  }
}
