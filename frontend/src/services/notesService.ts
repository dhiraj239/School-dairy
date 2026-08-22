import { ClassroomNote, CreateNoteDTO, UpdateNoteDTO, NoteFilterQuery } from '../../../backend/src/modules/classroom-notes/types.js';

const API_URL = '/api/v1/classroom-notes';
const FILES_API_URL = '/api/v1/files';

export class NotesService {
  private static getHeaders(): Record<string, string> {
    const token = localStorage.getItem('sd_access_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  static async getNotes(query: NoteFilterQuery): Promise<ClassroomNote[]> {
    const params = new URLSearchParams(query as any).toString();
    const res = await fetch(`${API_URL}?${params}`, { headers: this.getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch notes');
    return data.data;
  }

  static async createNote(payload: CreateNoteDTO): Promise<ClassroomNote> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to create note');
    return data.data;
  }

  static async updateNote(id: string, payload: UpdateNoteDTO): Promise<ClassroomNote> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to update note');
    return data.data;
  }

  static async deleteNote(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to delete note');
  }

  static async uploadFile(file: File): Promise<any> {
    // We send metadata as JSON in our mock upload instead of multipart/form-data
    const payload = {
      originalName: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      url: URL.createObjectURL(file)
    };
    
    const res = await fetch(`${FILES_API_URL}/upload`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to upload file');
    return data.data;
  }
}
