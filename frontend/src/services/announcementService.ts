import {
  Announcement,
  CreateAnnouncementDTO,
  UpdateAnnouncementDTO,
} from "../../../backend/src/modules/announcements/types.js";
const API_URL = "/api/v1/announcements";
export class AnnouncementService {
  private static getHeaders(): Record<string, string> {
    const token = localStorage.getItem("sd_access_token") || "";
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }
  static async getAnnouncements(query: any = {}): Promise<Announcement[]> {
    const params = new URLSearchParams(query).toString();
    const res = await fetch(`${API_URL}?${params}`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok)
      throw new Error(data.error?.message || "Failed to fetch announcements");
    return data.data;
  }
  static async createAnnouncement(
    payload: CreateAnnouncementDTO,
  ): Promise<Announcement> {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok)
      throw new Error(data.error?.message || "Failed to create announcement");
    return data.data;
  }
  static async updateAnnouncement(
    id: string,
    payload: UpdateAnnouncementDTO,
  ): Promise<Announcement> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok)
      throw new Error(data.error?.message || "Failed to update announcement");
    return data.data;
  }
  static async deleteAnnouncement(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error?.message || "Failed to delete announcement");
    }
  }
  static async getReadStatuses(): Promise<string[]> {
    const res = await fetch(`${API_URL}/read-statuses`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok)
      throw new Error(data.error?.message || "Failed to fetch read statuses");
    return data.data;
  }
  static async markAsRead(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/${id}/read`, {
      method: "POST",
      headers: this.getHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error?.message || "Failed to mark as read");
    }
  }
}
