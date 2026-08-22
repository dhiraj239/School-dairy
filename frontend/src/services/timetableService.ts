const API_URL = '/api/v1/timetable';

export class TimetableService {
  private static getHeaders(): Record<string, string> {
    const token = localStorage.getItem('sd_access_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  static async getTimetable(query: any = {}): Promise<any[]> {
    const params = new URLSearchParams(query as any).toString();
    const res = await fetch(`${API_URL}?${params}`, { headers: this.getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch timetable');
    return data.data;
  }

  static async createEntry(payload: any): Promise<any> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to create entry');
    return data.data;
  }

  static async updateEntry(id: string, payload: any): Promise<any> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to update entry');
    return data.data;
  }

  static async deleteEntry(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    if (res.status !== 204) {
      const data = await res.json();
      throw new Error(data.error?.message || 'Failed to delete entry');
    }
  }
}
