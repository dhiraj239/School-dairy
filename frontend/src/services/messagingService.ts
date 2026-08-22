import { GroupType, MessageGroup, GroupMember, Message, CreateGroupDTO, SendMessageDTO } from '../../../backend/src/modules/messaging/types.js';

const API_URL = '/api/v1/messages';

export class MessagingService {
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

  public static async getGroups(): Promise<MessageGroup[]> {
    const response = await fetch(`${API_URL}/groups`, { headers: this.getHeaders() });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch groups');
    return data.data;
  }

  public static async getGroupDetails(id: string): Promise<{ group: MessageGroup; members: GroupMember[] }> {
    const response = await fetch(`${API_URL}/groups/${id}`, { headers: this.getHeaders() });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch group details');
    return data.data;
  }

  public static async createGroup(dto: CreateGroupDTO): Promise<MessageGroup> {
    const response = await fetch(`${API_URL}/groups`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to create group');
    return data.data;
  }

  public static async getMessages(groupId: string): Promise<Message[]> {
    const response = await fetch(`${API_URL}/groups/${groupId}/messages`, { headers: this.getHeaders() });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch messages');
    return data.data;
  }

  public static async sendMessage(groupId: string, dto: SendMessageDTO): Promise<Message> {
    const response = await fetch(`${API_URL}/groups/${groupId}/messages`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to send message');
    return data.data;
  }

  public static async addMember(groupId: string, memberId: string): Promise<GroupMember> {
    const response = await fetch(`${API_URL}/groups/${groupId}/members`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ memberId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to add member');
    return data.data;
  }

  public static async removeMember(groupId: string, memberId: string): Promise<void> {
    const response = await fetch(`${API_URL}/groups/${groupId}/members/${memberId}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Failed to remove member');
  }
}
