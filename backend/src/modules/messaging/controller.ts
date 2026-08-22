import { Request, Response } from 'express';
import { messagingService } from './service.js';

export class MessagingController {
  public async getGroups(req: Request, res: Response): Promise<void> {
    try {
      const groups = await messagingService.getGroupsForUser(req.user);
      res.json({ success: true, data: groups });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async getGroupDetails(req: Request, res: Response): Promise<void> {
    try {
      const details = await messagingService.getGroupDetails(req.params.id, req.user);
      res.json({ success: true, data: details });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async createGroup(req: Request, res: Response): Promise<void> {
    try {
      const group = await messagingService.createGroup(req.user, req.body);
      res.status(201).json({ success: true, data: group });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async addMember(req: Request, res: Response): Promise<void> {
    try {
      const member = await messagingService.addMember(req.params.id, req.user, req.body.memberId);
      res.json({ success: true, data: member });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async removeMember(req: Request, res: Response): Promise<void> {
    try {
      await messagingService.removeMember(req.params.id, req.user, req.params.userId);
      res.json({ success: true, data: null });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async getMessages(req: Request, res: Response): Promise<void> {
    try {
      const messages = await messagingService.getMessages(req.params.id, req.user);
      res.json({ success: true, data: messages });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      const msg = await messagingService.sendMessage(req.params.id, req.user, req.body);
      res.status(201).json({ success: true, data: msg });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }

  public async markMessageAsRead(req: Request, res: Response): Promise<void> {
    try {
      await messagingService.markMessageAsRead(req.params.id, req.params.messageId, req.user);
      res.json({ success: true, data: null });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ success: false, error: { message: error.message } });
    }
  }
}

export const messagingController = new MessagingController();
