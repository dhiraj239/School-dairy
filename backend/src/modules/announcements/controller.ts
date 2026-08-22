import { Request, Response, NextFunction } from "express";
import { announcementService } from "./service.js";
export const getAnnouncements = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const announcements = await announcementService.getAnnouncementsForUser(
      (req as any).user,
      req.query,
    );
    res.json({ data: announcements, meta: { total: announcements.length } });
  } catch (err) {
    next(err);
  }
};
export const createAnnouncement = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const announcement = await announcementService.createAnnouncement(
      (req as any).user,
      req.body,
    );
    res.status(201).json({ data: announcement });
  } catch (err) {
    next(err);
  }
};
export const updateAnnouncement = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const announcement = await announcementService.updateAnnouncement(
      req.params.id,
      (req as any).user,
      req.body,
    );
    res.json({ data: announcement });
  } catch (err) {
    next(err);
  }
};
export const deleteAnnouncement = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await announcementService.deleteAnnouncement(
      req.params.id,
      (req as any).user,
    );
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
export const markAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await announcementService.markAsRead(req.params.id, (req as any).user);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
export const getReadStatuses = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const readIds = await announcementService.getReadStatuses(
      (req as any).user,
    );
    res.json({ data: readIds });
  } catch (err) {
    next(err);
  }
};
