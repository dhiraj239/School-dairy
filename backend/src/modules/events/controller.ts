/**
 * @file Events Controller
 * @module @school-diary/backend/modules/events/controller
 * @description HTTP request handlers for events API endpoints (PRD Section 33, 46, 47, 48).
 */

import { Request, Response } from 'express';
import { eventService } from './service.js';

export class EventController {
  async getEvents(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const result = await eventService.getEvents(user, req.query);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to fetch events',
        errors: error.errors,
      });
    }
  }

  async getEventById(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const event = await eventService.getEventById(req.params.id, user);
      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve event',
        errors: error.errors,
      });
    }
  }

  async createEvent(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
        name: 'Dr. Rajesh Sharma',
      };

      const created = await eventService.createEvent(req.body, user);
      res.status(201).json({
        success: true,
        message: 'Event created successfully',
        data: created,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to create event',
        errors: error.errors,
      });
    }
  }

  async updateEvent(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const updated = await eventService.updateEvent(req.params.id, req.body, user);
      res.status(200).json({
        success: true,
        message: 'Event updated successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update event',
        errors: error.errors,
      });
    }
  }

  async cancelEvent(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const cancelled = await eventService.cancelEvent(req.params.id, req.body, user);
      res.status(200).json({
        success: true,
        message: 'Event cancelled and notification broadcasted',
        data: cancelled,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to cancel event',
        errors: error.errors,
      });
    }
  }

  async deleteEvent(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
        schoolId: 'sch-oakridge-001',
      };

      const result = await eventService.deleteEvent(req.params.id, user);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to delete event',
        errors: error.errors,
      });
    }
  }

  async registerForEvent(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-stu-01',
        roleCode: 'STUDENT',
        name: 'Aarav Kumar',
        email: 'student@oakridgeacademy.edu',
      };

      const registration = await eventService.registerForEvent(req.params.id, req.body, user);
      res.status(201).json({
        success: true,
        message: 'Registration confirmed successfully',
        data: registration,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to complete registration',
        errors: error.errors,
      });
    }
  }

  async getEventRegistrations(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
      };

      const registrations = await eventService.getEventRegistrations(req.params.id, user);
      res.status(200).json({
        success: true,
        data: registrations,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to fetch event registrations',
        errors: error.errors,
      });
    }
  }

  async getUserRegistrations(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-stu-01',
        roleCode: 'STUDENT',
      };

      const registrations = await eventService.getUserRegistrations(user);
      res.status(200).json({
        success: true,
        data: registrations,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to fetch user registrations',
      });
    }
  }

  async cancelRegistration(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-stu-01',
        roleCode: 'STUDENT',
      };

      const updated = await eventService.cancelRegistration(req.params.id, req.body.reason, user);
      res.status(200).json({
        success: true,
        message: 'Registration cancelled successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to cancel registration',
      });
    }
  }

  async updateRegistrationStatus(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user || {
        id: 'usr-admin-01',
        roleCode: 'SCHOOL_ADMIN',
      };

      const updated = await eventService.updateRegistrationStatus(req.params.id, req.body.status, user);
      res.status(200).json({
        success: true,
        message: 'Registration status updated',
        data: updated,
      });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update registration status',
      });
    }
  }
}

export const eventController = new EventController();
