/**
 * @file Notifications Types
 */

export type NotificationType = 
  | 'ASSIGNMENT_CREATED' 
  | 'ASSIGNMENT_SUBMITTED' 
  | 'ASSIGNMENT_EVALUATED'
  | 'ATTENDANCE_MARKED' 
  | 'ANNOUNCEMENT_PUBLISHED' 
  | 'MESSAGE_RECEIVED' 
  | 'QUERY_SUBMITTED'
  | 'QUERY_ASSIGNED'
  | 'QUERY_RESPONDED'
  | 'QUERY_RESOLVED'
  | 'QUERY_CLOSED'
  | 'EVENT_CREATED'
  | 'EVENT_REGISTRATION_CONFIRMED'
  | 'EVENT_REGISTRATION_CANCELLED'
  | 'EVENT_CANCELLED'
  | 'EVENT_REMINDER'
  | 'EXAM_SCHEDULED'
  | 'EXAM_UPDATED'
  | 'EXAM_RESULTS_PUBLISHED'
  | 'EXAM_REMINDER'
  | 'SYSTEM_ALERT';

export type DeliveryChannel = 'IN_APP' | 'EMAIL' | 'PUSH';

export interface Notification {
  id: string;
  userId: string;
  schoolId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreference {
  userId: string;
  type: NotificationType;
  channels: DeliveryChannel[];
}

export interface CreateNotificationDTO {
  userId: string;
  schoolId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
}

export interface UpdatePreferencesDTO {
  preferences: {
    type: NotificationType;
    channels: DeliveryChannel[];
  }[];
}
