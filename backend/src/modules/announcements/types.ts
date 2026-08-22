export type AnnouncementScope = "SCHOOL" | "CLASS" | "ROLE";
export type AnnouncementCategory =
  "ACADEMIC" | "EVENT" | "HOLIDAY" | "URGENT" | "OTHER";
export type AnnouncementPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TargetRole = "STUDENT" | "PARENT" | "TEACHER" | "ADMIN";
export interface Announcement {
  id: string;
  schoolId: string;
  title: string;
  content: string;
  scope: AnnouncementScope;
  targetClassIds?: string[];
  targetRoles?: TargetRole[];
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  startDate: string;
  endDate?: string;
  attachmentUrls?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}
export interface CreateAnnouncementDTO {
  title: string;
  content: string;
  scope: AnnouncementScope;
  targetClassIds?: string[];
  targetRoles?: TargetRole[];
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  startDate: string;
  endDate?: string;
  attachmentUrls?: string[];
}
export interface UpdateAnnouncementDTO {
  title?: string;
  content?: string;
  category?: AnnouncementCategory;
  priority?: AnnouncementPriority;
  startDate?: string;
  endDate?: string;
  attachmentUrls?: string[];
}
export interface AnnouncementReadStatus {
  id: string;
  announcementId: string;
  userId: string;
  readAt: string;
}
