export type GroupType = 'CLASS' | 'SUBJECT' | 'PROJECT' | 'GENERAL';

export interface MessageGroup {
  id: string;
  schoolId: string;
  name: string;
  description?: string;
  type: GroupType;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
}

export interface FileAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
}

export interface Message {
  id: string;
  groupId: string;
  senderId: string;
  content: string;
  attachments?: FileAttachment[];
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  readBy: string[];
}

export interface CreateGroupDTO {
  name: string;
  description?: string;
  type: GroupType;
  memberIds?: string[];
}

export interface SendMessageDTO {
  content: string;
  attachments?: FileAttachment[];
}
