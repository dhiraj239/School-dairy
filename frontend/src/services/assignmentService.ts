import { CreateAssignmentDTO, SubmitAssignmentDTO, EvaluateSubmissionDTO } from '../../../backend/src/modules/assignments/types.js';

const API_URL = '/api/v1/assignments';

export class AssignmentService {
  private static getHeaders(): Record<string, string> {
    const token = localStorage.getItem('sd_access_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  static async getAssignments(query: any = {}): Promise<any[]> {
    const params = new URLSearchParams(query).toString();
    const res = await fetch(`${API_URL}?${params}`, { headers: this.getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch assignments');
    return data.data;
  }

  static async getAssignmentById(id: string): Promise<any> {
    const res = await fetch(`${API_URL}/${id}`, { headers: this.getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch assignment');
    return data.data;
  }

  static async createAssignment(payload: CreateAssignmentDTO): Promise<any> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to create assignment');
    return data.data;
  }

  static async getSubmissions(assignmentId: string): Promise<any[]> {
    const res = await fetch(`${API_URL}/${assignmentId}/submissions`, { headers: this.getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch submissions');
    return data.data;
  }

  static async submitAssignment(assignmentId: string, payload: SubmitAssignmentDTO): Promise<any> {
    const res = await fetch(`${API_URL}/${assignmentId}/submit`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to submit assignment');
    return data.data;
  }

  static async evaluateSubmission(assignmentId: string, submissionId: string, payload: EvaluateSubmissionDTO): Promise<any> {
    const res = await fetch(`${API_URL}/${assignmentId}/submissions/${submissionId}/evaluate`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to evaluate submission');
    return data.data;
  }
}
