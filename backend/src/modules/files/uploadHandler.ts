/**
 * @file Files Upload Handler
 */
import { Request, Response, NextFunction } from 'express';
import { fileStorageService } from './storageService.js';
import { FileMetadata } from './types.js';
import crypto from 'crypto';

// Basic mock for Multer or custom upload handling
export const handleUpload = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    // Since we are mocking, we assume file metadata is sent in body for this assignment
    const { originalName, mimeType, size, url } = req.body;
    if (!originalName || !mimeType || !size) {
      return res.status(400).json({ error: { message: 'Missing file details' } });
    }

    // Check size limit (e.g. 10MB)
    if (size > 10 * 1024 * 1024) {
      return res.status(400).json({ error: { message: 'File too large' } });
    }

    const newFile: FileMetadata = {
      id: `file-${crypto.randomUUID()}`,
      originalName,
      mimeType,
      size,
      url: url || `https://mock-storage.example.com/${originalName}`,
      uploadedBy: user.userId,
      createdAt: new Date().toISOString(),
      isDeleted: false,
    };

    await fileStorageService.saveFileMetadata(newFile);

    res.status(201).json({ data: newFile });
  } catch (err) {
    next(err);
  }
};
