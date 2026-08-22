/**
 * @file Notifications Controller
 */
import { Request, Response } from 'express';
import { notificationService } from './service.js';

export class NotificationController {
  public async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const data = await notificationService.getNotifications((req as any).user);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const data = await notificationService.getUnreadCount((req as any).user);
      res.json({ success: true, data: { count: data } });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      await notificationService.markAsRead(req.params.id, (req as any).user);
      res.json({ success: true, data: null });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      await notificationService.markAllAsRead((req as any).user);
      res.json({ success: true, data: null });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async getPreferences(req: Request, res: Response): Promise<void> {
    try {
      const data = await notificationService.getPreferences((req as any).user);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async updatePreferences(req: Request, res: Response): Promise<void> {
    try {
      await notificationService.updatePreferences((req as any).user, req.body);
      res.json({ success: true, data: null });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }
}

export const notificationController = new NotificationController();
