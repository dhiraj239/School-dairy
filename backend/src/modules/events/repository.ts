/**
 * @file Events Data Access Repository
 * @module @school-diary/backend/modules/events/repository
 * @description In-memory data store, querying, registration management, and analytics for School Events (PRD Section 33, 39, 40, 45, 68, 85).
 */

import {
  Event,
  EventRegistration,
  CreateEventDTO,
  EventFilterQuery,
  PaginatedEventsResponse,
  EventStats,
  EventCategory,
  EventStatus,
  EventRegistrationStatus,
} from './types.js';

class EventRepository {
  private events: Event[] = [
    {
      id: 'evt-sci-001',
      schoolId: 'sch-oakridge-001',
      title: 'Annual Science & Robotics Tech Expo 2026',
      description:
        'Showcase of student innovation featuring autonomous robotics, renewable energy working models, AI computer vision demonstrations, and interactive chemistry labs. Keynote address by Dr. Meera Nambiar, Senior Scientist at ISRO.',
      category: 'academic',
      status: 'published',
      startDate: '2026-09-05T09:00:00Z',
      endDate: '2026-09-05T16:30:00Z',
      location: 'Main Auditorium & STEM Complex, Block B',
      isVirtual: false,
      organizerId: 'usr-tch-02',
      organizerName: 'Vikram Mehta',
      organizerRole: 'SUBJECT_TEACHER',
      organizerEmail: 'vikram.mehta@oakridgeacademy.edu',
      targetAudience: 'all',
      targetGrades: ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
      registrationRequired: true,
      registrationDeadline: '2026-09-03T23:59:59Z',
      maxAttendees: 150,
      currentAttendeesCount: 42,
      coverImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
      attachments: [
        {
          id: 'att-evt-001',
          name: 'Science_Expo_2026_Schedule_and_Floor_Map.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 645000,
          mimeType: 'application/pdf',
          uploadedAt: '2026-08-15T10:00:00Z',
        },
        {
          id: 'att-evt-002',
          name: 'Robotics_Arena_Rules_and_Safety.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 320000,
          mimeType: 'application/pdf',
          uploadedAt: '2026-08-15T10:05:00Z',
        },
      ],
      tags: ['Science', 'Robotics', 'STEM', 'Exhibition'],
      isDeleted: false,
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-18T14:20:00Z',
    },
    {
      id: 'evt-ptm-002',
      schoolId: 'sch-oakridge-001',
      title: 'Term 1 Comprehensive Parent-Teacher Conference (PTM)',
      description:
        'Individual performance discussions for Term 1 academic progress, attendance records, holistic co-curricular feedback, and goal-setting for board exam preparations.',
      category: 'parent_teacher',
      status: 'published',
      startDate: '2026-08-28T08:30:00Z',
      endDate: '2026-08-28T14:30:00Z',
      location: 'Respective Homeroom Classrooms (Grades 1 to 12)',
      isVirtual: false,
      organizerId: 'usr-tch-01',
      organizerName: 'Ananya Sen',
      organizerRole: 'CLASS_TEACHER',
      organizerEmail: 'ananya.sen@oakridgeacademy.edu',
      targetAudience: 'parents',
      registrationRequired: true,
      registrationDeadline: '2026-08-27T18:00:00Z',
      maxAttendees: 200,
      currentAttendeesCount: 95,
      coverImageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
      attachments: [
        {
          id: 'att-evt-003',
          name: 'PTM_Time_Slot_Allocation_Guidelines.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 210000,
          mimeType: 'application/pdf',
          uploadedAt: '2026-08-12T09:00:00Z',
        },
      ],
      tags: ['PTM', 'Academics', 'Parents', 'Feedback'],
      isDeleted: false,
      createdAt: '2026-08-12T09:00:00Z',
      updatedAt: '2026-08-16T11:00:00Z',
    },
    {
      id: 'evt-spt-003',
      schoolId: 'sch-oakridge-001',
      title: 'Inter-House Athletics Meet & Track Trials 2026',
      description:
        'Annual track and field championships across 100m sprint, 4x100m relay, long jump, high jump, and shot put events. Open to all houses: Phoenix, Hydra, Pegasus, and Orion.',
      category: 'sports',
      status: 'published',
      startDate: '2026-09-12T07:30:00Z',
      endDate: '2026-09-12T17:00:00Z',
      location: 'Olympic Track & Sports Complex, North Field',
      isVirtual: false,
      organizerId: 'usr-admin-01',
      organizerName: 'Dr. Rajesh Sharma',
      organizerRole: 'SCHOOL_ADMIN',
      organizerEmail: 'admin@oakridgeacademy.edu',
      targetAudience: 'students',
      registrationRequired: true,
      registrationDeadline: '2026-09-08T17:00:00Z',
      maxAttendees: 80,
      currentAttendeesCount: 65,
      coverImageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80',
      attachments: [
        {
          id: 'att-evt-004',
          name: 'Track_Events_Rulebook_and_Age_Categories.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 450000,
          mimeType: 'application/pdf',
          uploadedAt: '2026-08-10T11:30:00Z',
        },
      ],
      tags: ['Sports', 'Athletics', 'Inter-House', 'Track'],
      isDeleted: false,
      createdAt: '2026-08-10T11:30:00Z',
      updatedAt: '2026-08-17T09:15:00Z',
    },
    {
      id: 'evt-cul-004',
      schoolId: 'sch-oakridge-001',
      title: 'Grand Independence Day Flag Hoisting & Cultural Gala',
      description:
        'Ceremonial tricolour flag hoisting, march past by NCC cadet contingent, patriotic orchestra performances, and classical dance drama presentations by student troupes.',
      category: 'celebration',
      status: 'completed',
      startDate: '2026-08-15T08:00:00Z',
      endDate: '2026-08-15T11:30:00Z',
      location: 'Central Quadrangle & School Front Lawns',
      isVirtual: false,
      organizerId: 'usr-admin-01',
      organizerName: 'Dr. Rajesh Sharma',
      organizerRole: 'SCHOOL_ADMIN',
      organizerEmail: 'admin@oakridgeacademy.edu',
      targetAudience: 'all',
      registrationRequired: false,
      currentAttendeesCount: 650,
      coverImageUrl: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=800&auto=format&fit=crop&q=80',
      attachments: [],
      tags: ['Celebration', 'Independence Day', 'Cultural', 'National'],
      isDeleted: false,
      createdAt: '2026-08-01T10:00:00Z',
      updatedAt: '2026-08-15T12:00:00Z',
    },
    {
      id: 'evt-wrk-005',
      schoolId: 'sch-oakridge-001',
      title: 'Cybersecurity, AI Ethics & Safe Social Media Workshop',
      description:
        'Interactive virtual masterclass conducted by CERT-In security consultants on privacy safeguards, recognizing phishing, responsible generative AI usage, and cyber hygiene.',
      category: 'workshop',
      status: 'published',
      startDate: '2026-09-18T16:00:00Z',
      endDate: '2026-09-18T18:00:00Z',
      location: 'Virtual Webinar Room (Zoom / Google Meet)',
      isVirtual: true,
      meetingUrl: 'https://meet.google.com/oak-cyber-safe',
      organizerId: 'usr-tch-02',
      organizerName: 'Vikram Mehta',
      organizerRole: 'SUBJECT_TEACHER',
      organizerEmail: 'vikram.mehta@oakridgeacademy.edu',
      targetAudience: 'all',
      registrationRequired: true,
      registrationDeadline: '2026-09-17T20:00:00Z',
      maxAttendees: 300,
      currentAttendeesCount: 112,
      coverImageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
      attachments: [
        {
          id: 'att-evt-005',
          name: 'Cyber_Safety_Student_Handbook_2026.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 780000,
          mimeType: 'application/pdf',
          uploadedAt: '2026-08-16T14:00:00Z',
        },
      ],
      tags: ['Workshop', 'Cybersecurity', 'AI Ethics', 'Webinar'],
      isDeleted: false,
      createdAt: '2026-08-16T14:00:00Z',
      updatedAt: '2026-08-19T10:00:00Z',
    },
    {
      id: 'evt-hol-006',
      schoolId: 'sch-oakridge-001',
      title: 'Mid-Autumn Institutional Recess & Staff Development Day',
      description:
        'School administrative offices and academic faculties will remain closed for students for institutional staff development workshops and classroom syllabus sync.',
      category: 'holiday',
      status: 'published',
      startDate: '2026-09-25T00:00:00Z',
      endDate: '2026-09-26T23:59:59Z',
      location: 'Entire Campus',
      isVirtual: false,
      organizerId: 'usr-admin-01',
      organizerName: 'Dr. Rajesh Sharma',
      organizerRole: 'SCHOOL_ADMIN',
      organizerEmail: 'admin@oakridgeacademy.edu',
      targetAudience: 'all',
      registrationRequired: false,
      currentAttendeesCount: 0,
      coverImageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
      attachments: [],
      tags: ['Holiday', 'Recess', 'Staff Development'],
      isDeleted: false,
      createdAt: '2026-08-14T12:00:00Z',
      updatedAt: '2026-08-14T12:00:00Z',
    },
  ];

  private registrations: EventRegistration[] = [
    {
      id: 'reg-001',
      eventId: 'evt-sci-001',
      eventTitle: 'Annual Science & Robotics Tech Expo 2026',
      ticketNumber: 'TKT-SCI-98401',
      userId: 'usr-stu-01',
      userName: 'Aarav Kumar',
      userEmail: 'student@oakridgeacademy.edu',
      userRole: 'STUDENT',
      studentGrade: 'Grade 10-A',
      status: 'confirmed',
      notes: 'Presenting Obstacle-avoiding Arduino robot project in Room 204.',
      emergencyContact: '+1-555-0199',
      guestsCount: 1,
      registeredAt: '2026-08-16T10:30:00Z',
    },
    {
      id: 'reg-002',
      eventId: 'evt-ptm-002',
      eventTitle: 'Term 1 Comprehensive Parent-Teacher Conference (PTM)',
      ticketNumber: 'TKT-PTM-44102',
      userId: 'usr-par-01',
      userName: 'Priya Kumar',
      userEmail: 'parent@oakridgeacademy.edu',
      userRole: 'PARENT',
      studentGrade: 'Grade 10-A (Aarav Kumar)',
      status: 'confirmed',
      notes: 'Requesting 10:30 AM slot with Mrs. Sen and Mr. Mehta.',
      emergencyContact: '+1-555-0199',
      guestsCount: 2,
      registeredAt: '2026-08-13T14:15:00Z',
    },
    {
      id: 'reg-003',
      eventId: 'evt-spt-003',
      eventTitle: 'Inter-House Athletics Meet & Track Trials 2026',
      ticketNumber: 'TKT-SPT-10293',
      userId: 'usr-stu-01',
      userName: 'Aarav Kumar',
      userEmail: 'student@oakridgeacademy.edu',
      userRole: 'STUDENT',
      studentGrade: 'Grade 10-A',
      status: 'confirmed',
      notes: 'Participating in 100m sprint (Orion House).',
      emergencyContact: '+1-555-0199',
      guestsCount: 0,
      registeredAt: '2026-08-11T16:00:00Z',
    },
  ];

  public async findAll(filters: EventFilterQuery = {}, currentUserId?: string): Promise<PaginatedEventsResponse> {
    const now = new Date().getTime();
    let result = this.events.filter(e => !e.isDeleted);

    // Status filter
    if (filters.status && filters.status !== 'all') {
      result = result.filter(e => e.status === filters.status);
    } else {
      // By default show published and completed (and draft if organizer/admin)
      // will be handled in service authorization layer
    }

    // Category filter (PRD Section 40)
    if (filters.category && filters.category !== 'all') {
      result = result.filter(e => e.category === filters.category);
    }

    // Timeframe filter (PRD Section 40)
    if (filters.timeframe) {
      if (filters.timeframe === 'upcoming') {
        result = result.filter(e => new Date(e.endDate).getTime() >= now);
      } else if (filters.timeframe === 'past') {
        result = result.filter(e => new Date(e.endDate).getTime() < now);
      } else if (filters.timeframe === 'today') {
        const todayStr = new Date().toISOString().split('T')[0];
        result = result.filter(e => {
          const s = e.startDate.split('T')[0];
          const end = e.endDate.split('T')[0];
          return s <= todayStr && end >= todayStr;
        });
      }
    }

    // Date range filter
    if (filters.startDate) {
      const from = new Date(filters.startDate).getTime();
      result = result.filter(e => new Date(e.endDate).getTime() >= from);
    }
    if (filters.endDate) {
      const to = new Date(filters.endDate).getTime();
      result = result.filter(e => new Date(e.startDate).getTime() <= to);
    }

    // Registration status filter
    if (filters.registrationStatus && (filters.registrationStatus as string) !== 'all') {
      if (filters.registrationStatus === 'not_required') {
        result = result.filter(e => !e.registrationRequired);
      } else if (filters.registrationStatus === 'open') {
        result = result.filter(e => {
          if (!e.registrationRequired || e.status !== 'published') return false;
          if (e.maxAttendees && e.currentAttendeesCount >= e.maxAttendees) return false;
          if (e.registrationDeadline && new Date(e.registrationDeadline).getTime() < now) return false;
          return new Date(e.startDate).getTime() > now;
        });
      } else if (filters.registrationStatus === 'full') {
        result = result.filter(e => e.registrationRequired && e.maxAttendees && e.currentAttendeesCount >= e.maxAttendees);
      } else if (filters.registrationStatus === 'closed') {
        result = result.filter(e => {
          if (!e.registrationRequired) return false;
          const deadlinePassed = e.registrationDeadline && new Date(e.registrationDeadline).getTime() < now;
          const isPast = new Date(e.startDate).getTime() <= now;
          return deadlinePassed || isPast;
        });
      }
    }

    // Organizer filter
    if (filters.organizerId) {
      result = result.filter(e => e.organizerId === filters.organizerId);
    }

    // Target Audience filter
    if (filters.targetAudience && filters.targetAudience !== 'all') {
      result = result.filter(e => e.targetAudience === 'all' || e.targetAudience === filters.targetAudience);
    }

    // Authorization-Aware Search (PRD Section 39)
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        item =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.organizerName.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Calculate Comprehensive Analytics & Reporting Stats (PRD Section 68)
    const allNonDeleted = this.events.filter(e => !e.isDeleted);
    const stats: EventStats = {
      totalEvents: allNonDeleted.length,
      upcomingEvents: allNonDeleted.filter(e => new Date(e.endDate).getTime() >= now && e.status !== 'cancelled').length,
      pastEvents: allNonDeleted.filter(e => new Date(e.endDate).getTime() < now || e.status === 'completed').length,
      publishedEvents: allNonDeleted.filter(e => e.status === 'published').length,
      cancelledEvents: allNonDeleted.filter(e => e.status === 'cancelled').length,
      totalRegistrations: this.registrations.length,
      confirmedRegistrations: this.registrations.filter(r => r.status === 'confirmed').length,
      attendedRegistrations: this.registrations.filter(r => r.status === 'attended').length,
      byCategory: {
        academic: allNonDeleted.filter(e => e.category === 'academic').length,
        sports: allNonDeleted.filter(e => e.category === 'sports').length,
        cultural: allNonDeleted.filter(e => e.category === 'cultural').length,
        parent_teacher: allNonDeleted.filter(e => e.category === 'parent_teacher').length,
        holiday: allNonDeleted.filter(e => e.category === 'holiday').length,
        workshop: allNonDeleted.filter(e => e.category === 'workshop').length,
        celebration: allNonDeleted.filter(e => e.category === 'celebration').length,
        competition: allNonDeleted.filter(e => e.category === 'competition').length,
        other: allNonDeleted.filter(e => e.category === 'other').length,
      },
    };

    // Sorting
    const sortBy = filters.sortBy || 'startDate';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;

    result.sort((a, b) => {
      let valA: any = new Date(a.startDate).getTime();
      let valB: any = new Date(b.startDate).getTime();

      if (sortBy === 'createdAt') {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (sortBy === 'title') {
        valA = a.title.toLowerCase();
        valB = b.title.toLowerCase();
      }

      if (valA < valB) return -1 * sortOrder;
      if (valA > valB) return 1 * sortOrder;
      return 0;
    });

    // Pagination
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 20;
    const total = result.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedEvents = result.slice(startIndex, startIndex + limit);

    // Map user registration details if currentUserId is provided
    const enrichedEvents = paginatedEvents.map(evt => {
      const userReg = currentUserId
        ? this.registrations.find(r => r.eventId === evt.id && r.userId === currentUserId && r.status !== 'cancelled')
        : null;
      return {
        ...evt,
        userRegistration: userReg || null,
      };
    });

    return {
      events: enrichedEvents,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats,
    };
  }

  public async findById(id: string, currentUserId?: string): Promise<(Event & { userRegistration?: EventRegistration | null }) | undefined> {
    const event = this.events.find(e => e.id === id && !e.isDeleted);
    if (!event) return undefined;

    const userReg = currentUserId
      ? this.registrations.find(r => r.eventId === event.id && r.userId === currentUserId && r.status !== 'cancelled')
      : null;

    return {
      ...event,
      userRegistration: userReg || null,
    };
  }

  public async create(
    dto: CreateEventDTO,
    organizer: { id: string; name: string; role: string; email?: string; schoolId?: string }
  ): Promise<Event> {
    const event: Event = {
      id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      schoolId: organizer.schoolId || 'sch-oakridge-001',
      title: dto.title,
      description: dto.description,
      category: dto.category,
      status: dto.status || 'published',
      startDate: dto.startDate,
      endDate: dto.endDate,
      location: dto.location,
      isVirtual: Boolean(dto.isVirtual),
      meetingUrl: dto.meetingUrl,
      organizerId: organizer.id,
      organizerName: organizer.name,
      organizerRole: organizer.role,
      organizerEmail: organizer.email,
      targetAudience: dto.targetAudience || 'all',
      targetGrades: dto.targetGrades,
      registrationRequired: Boolean(dto.registrationRequired),
      registrationDeadline: dto.registrationDeadline,
      maxAttendees: dto.maxAttendees,
      currentAttendeesCount: 0,
      attachments: dto.attachments || [],
      tags: dto.tags || [dto.category],
      coverImageUrl: dto.coverImageUrl,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.events.unshift(event);
    return event;
  }

  public async update(id: string, updates: Partial<Event>): Promise<Event> {
    const index = this.events.findIndex(e => e.id === id && !e.isDeleted);
    if (index === -1) throw new Error('Event not found');

    this.events[index] = {
      ...this.events[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.events[index];
  }

  public async softDelete(id: string, deletedBy: string): Promise<boolean> {
    const index = this.events.findIndex(e => e.id === id && !e.isDeleted);
    if (index === -1) return false;

    this.events[index].isDeleted = true;
    this.events[index].deletedAt = new Date().toISOString();
    this.events[index].deletedBy = deletedBy;
    this.events[index].updatedAt = new Date().toISOString();
    return true;
  }

  // --- Registration Methods ---

  public async createRegistration(
    eventId: string,
    user: { id: string; name: string; email: string; role: string; studentGrade?: string },
    details: { notes?: string; emergencyContact?: string; dietaryRequirements?: string; guestsCount?: number }
  ): Promise<EventRegistration> {
    const event = this.events.find(e => e.id === eventId && !e.isDeleted);
    if (!event) throw new Error('Event not found');

    // Check existing active registration
    const existing = this.registrations.find(r => r.eventId === eventId && r.userId === user.id && r.status !== 'cancelled');
    if (existing) {
      throw new Error('You have already registered for this event');
    }

    const ticketNumber = `TKT-${event.category.substring(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const registration: EventRegistration = {
      id: `reg-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      eventId,
      eventTitle: event.title,
      ticketNumber,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      studentGrade: user.studentGrade,
      status: 'confirmed',
      notes: details.notes,
      emergencyContact: details.emergencyContact,
      dietaryRequirements: details.dietaryRequirements,
      guestsCount: details.guestsCount || 0,
      registeredAt: new Date().toISOString(),
    };

    this.registrations.push(registration);

    // Increment attendee count (+ 1 user + guests)
    const addCount = 1 + (details.guestsCount || 0);
    event.currentAttendeesCount = (event.currentAttendeesCount || 0) + addCount;
    event.updatedAt = new Date().toISOString();

    return registration;
  }

  public async findRegistrationById(registrationId: string): Promise<EventRegistration | undefined> {
    return this.registrations.find(r => r.id === registrationId);
  }

  public async findRegistrationsByEventId(eventId: string): Promise<EventRegistration[]> {
    return this.registrations
      .filter(r => r.eventId === eventId)
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
  }

  public async findRegistrationsByUserId(userId: string): Promise<(EventRegistration & { event?: Event })[]> {
    const userRegs = this.registrations.filter(r => r.userId === userId);
    return userRegs
      .map(reg => {
        const event = this.events.find(e => e.id === reg.eventId && !e.isDeleted);
        return {
          ...reg,
          event,
        };
      })
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
  }

  public async updateRegistrationStatus(
    registrationId: string,
    status: EventRegistrationStatus,
    reason?: string
  ): Promise<EventRegistration> {
    const regIndex = this.registrations.findIndex(r => r.id === registrationId);
    if (regIndex === -1) throw new Error('Registration not found');

    const reg = this.registrations[regIndex];
    const prevStatus = reg.status;
    reg.status = status;

    if (status === 'cancelled') {
      reg.cancelledAt = new Date().toISOString();
      reg.cancellationReason = reason || 'Cancelled by user or administrator';

      // Decrement attendee count
      if (prevStatus === 'confirmed' || prevStatus === 'attended') {
        const event = this.events.find(e => e.id === reg.eventId);
        if (event) {
          const deduct = 1 + (reg.guestsCount || 0);
          event.currentAttendeesCount = Math.max(0, (event.currentAttendeesCount || 0) - deduct);
          event.updatedAt = new Date().toISOString();
        }
      }
    } else if (status === 'attended') {
      reg.attendedAt = new Date().toISOString();
    }

    return reg;
  }
}

export const eventRepository = new EventRepository();
