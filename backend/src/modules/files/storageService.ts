/**
 * @file Files Storage Service (Mock)
 */
import { FileMetadata } from './types.js';

export class FileStorageService {
  private static instance: FileStorageService;
  private files: Map<string, FileMetadata> = new Map();

  private constructor() {}

  public static getInstance(): FileStorageService {
    if (!FileStorageService.instance) {
      FileStorageService.instance = new FileStorageService();
    }
    return FileStorageService.instance;
  }

  public async saveFileMetadata(metadata: FileMetadata): Promise<FileMetadata> {
    this.files.set(metadata.id, metadata);
    return metadata;
  }

  public async getFileMetadata(id: string): Promise<FileMetadata | null> {
    return this.files.get(id) || null;
  }

  public async deleteFile(id: string): Promise<boolean> {
    const file = this.files.get(id);
    if (file) {
      file.isDeleted = true;
      this.files.set(id, file);
      return true;
    }
    return false;
  }

  public async getFilesMetadata(ids: string[]): Promise<FileMetadata[]> {
    return ids.map(id => this.files.get(id)).filter(Boolean) as FileMetadata[];
  }
}

export const fileStorageService = FileStorageService.getInstance();
