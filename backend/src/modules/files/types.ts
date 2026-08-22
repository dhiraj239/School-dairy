/**
 * @file Files Types
 */

export interface FileMetadata {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string; // Internal mock URL or actual storage URL
  uploadedBy: string; // User ID
  createdAt: string;
  isDeleted: boolean;
}
