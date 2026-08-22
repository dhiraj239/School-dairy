/**
 * @file General Queries Data Access Repository
 * @module @school-diary/backend/modules/queries/repository
 * @description In-memory store and data access for General Queries system (PRD Section 37, 39, 40, 45, 85).
 */

import { Query, QueryResponse, CreateQueryDTO, QueryFilterQuery, PaginatedQueriesResponse, QueryStats, QueryCategory, QueryPriority, QueryStatus } from './types.js';

class QueryRepository {
  private queries: Query[] = [
    {
      id: 'qry-acad-001',
      schoolId: 'sch-oakridge-001',
      title: 'Clarification regarding Grade 10 Math Quadratic Equations homework',
      description: 'Hello Ma’am, I had a doubt regarding question 4 and 7 in the quadratic equation exercise assigned yesterday. Is the quadratic formula required or should we use factorisation method?',
      category: 'academic',
      priority: 'medium',
      status: 'responded',
      submitterId: 'usr-stu-01',
      submitterName: 'Aarav Kumar',
      submitterRole: 'STUDENT',
      submitterEmail: 'student@oakridgeacademy.edu',
      assigneeId: 'usr-tch-01',
      assigneeName: 'Ananya Sen',
      assigneeRole: 'CLASS_TEACHER',
      department: 'Mathematics Department',
      tags: ['Mathematics', 'Homework', 'Grade 10-A'],
      attachments: [
        {
          id: 'att-math-01',
          name: 'Exercise_4_Question_Photo.jpg',
          url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80',
          size: 420500,
          mimeType: 'image/jpeg',
          uploadedAt: '2026-08-19T10:15:00Z',
        },
      ],
      responseCount: 2,
      lastActivityAt: '2026-08-19T14:30:00Z',
      createdAt: '2026-08-19T10:15:00Z',
      updatedAt: '2026-08-19T14:30:00Z',
    },
    {
      id: 'qry-fin-002',
      schoolId: 'sch-oakridge-001',
      title: 'Term 2 Tuition Fee Receipt & Payment Gateway confirmation',
      description: 'Dear Accounts Team, I processed the term 2 tuition fee payment via the online portal yesterday evening. While the amount was debited from my account, the portal status still shows "Pending Verification". Kindly verify the transaction and generate the official tax receipt.',
      category: 'financial',
      priority: 'high',
      status: 'in_progress',
      submitterId: 'usr-par-01',
      submitterName: 'Priya Kumar',
      submitterRole: 'PARENT',
      submitterEmail: 'parent@oakridgeacademy.edu',
      assigneeId: 'usr-admin-01',
      assigneeName: 'Dr. Rajesh Sharma',
      assigneeRole: 'SCHOOL_ADMIN',
      department: 'Finance & Accounts Office',
      tags: ['Tuition Fee', 'Payment Receipt', 'Accounts'],
      attachments: [
        {
          id: 'att-rec-01',
          name: 'Bank_Debit_Advice_Ref98471.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 154200,
          mimeType: 'application/pdf',
          uploadedAt: '2026-08-18T16:20:00Z',
        },
      ],
      responseCount: 1,
      lastActivityAt: '2026-08-19T09:00:00Z',
      createdAt: '2026-08-18T16:20:00Z',
      updatedAt: '2026-08-19T09:00:00Z',
    },
    {
      id: 'qry-adm-003',
      schoolId: 'sch-oakridge-001',
      title: 'Request for change of Bus Route #12 stop to Palm Grove Junction',
      description: 'We have relocated to Palm Grove Apartments starting next Monday. Requesting the transport coordinator to update Aarav’s pickup and drop-off stop to Palm Grove Gate 2 on Route 12.',
      category: 'administrative',
      priority: 'medium',
      status: 'resolved',
      submitterId: 'usr-par-01',
      submitterName: 'Priya Kumar',
      submitterRole: 'PARENT',
      submitterEmail: 'parent@oakridgeacademy.edu',
      assigneeId: 'usr-admin-01',
      assigneeName: 'Dr. Rajesh Sharma',
      assigneeRole: 'SCHOOL_ADMIN',
      department: 'Transport Office',
      tags: ['Transport', 'Bus Route', 'Address Change'],
      resolutionNotes: 'Transport supervisor approved the route modification. Bus 12 driver Mr. Ramesh has been notified and updated roster is issued effective Monday.',
      resolvedAt: '2026-08-18T11:45:00Z',
      resolvedById: 'usr-admin-01',
      resolvedByName: 'Dr. Rajesh Sharma',
      responseCount: 2,
      lastActivityAt: '2026-08-18T11:45:00Z',
      createdAt: '2026-08-17T09:30:00Z',
      updatedAt: '2026-08-18T11:45:00Z',
    },
    {
      id: 'qry-tech-004',
      schoolId: 'sch-oakridge-001',
      title: 'Unable to preview PDF attachments on Safari Mobile iOS',
      description: 'When trying to view study notes PDFs inside the mobile safari browser, the preview frame occasionally shows a blank white screen instead of rendering the document.',
      category: 'technical',
      priority: 'low',
      status: 'submitted',
      submitterId: 'usr-stu-01',
      submitterName: 'Aarav Kumar',
      submitterRole: 'STUDENT',
      submitterEmail: 'student@oakridgeacademy.edu',
      department: 'IT & Systems Support',
      tags: ['Technical', 'Bug', 'Mobile App'],
      responseCount: 0,
      lastActivityAt: '2026-08-20T08:00:00Z',
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-08-20T08:00:00Z',
    },
    {
      id: 'qry-acad-005',
      schoolId: 'sch-oakridge-001',
      title: 'Chemistry Lab practical reschedule request due to annual sports rehearsal',
      description: 'Requesting permission to attend the Chemistry Titration practical in Batch B on Thursday instead of Batch A on Wednesday due to mandatory athletics team track trials.',
      category: 'academic',
      priority: 'high',
      status: 'closed',
      submitterId: 'usr-stu-01',
      submitterName: 'Aarav Kumar',
      submitterRole: 'STUDENT',
      submitterEmail: 'student@oakridgeacademy.edu',
      assigneeId: 'usr-tch-02',
      assigneeName: 'Vikram Mehta',
      assigneeRole: 'SUBJECT_TEACHER',
      department: 'Science Department',
      tags: ['Chemistry', 'Lab Practical', 'Reschedule'],
      resolutionNotes: 'Approved and accommodated in Thursday Batch B slot.',
      resolvedAt: '2026-08-16T15:00:00Z',
      resolvedById: 'usr-tch-02',
      resolvedByName: 'Vikram Mehta',
      closedAt: '2026-08-17T08:00:00Z',
      closedById: 'usr-stu-01',
      responseCount: 3,
      lastActivityAt: '2026-08-17T08:00:00Z',
      createdAt: '2026-08-15T14:00:00Z',
      updatedAt: '2026-08-17T08:00:00Z',
    },
  ];

  private responses: QueryResponse[] = [
    {
      id: 'resp-001',
      queryId: 'qry-acad-001',
      responderId: 'usr-tch-01',
      responderName: 'Ananya Sen',
      responderRole: 'CLASS_TEACHER',
      responderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ananya.sen@oakridgeacademy.edu',
      message: 'Hello Aarav! For Question 4 you can use simple factorisation by splitting the middle term. For Question 7, since the roots involve square roots, please use the standard quadratic formula. Remember to write step-by-step discriminant calculations.',
      isStaffResponse: true,
      createdAt: '2026-08-19T11:30:00Z',
    },
    {
      id: 'resp-002',
      queryId: 'qry-acad-001',
      responderId: 'usr-stu-01',
      responderName: 'Aarav Kumar',
      responderRole: 'STUDENT',
      responderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student@oakridgeacademy.edu',
      message: 'Understood Ma’am, thank you so much! I have solved it accordingly and prepared the notebook.',
      isStaffResponse: false,
      createdAt: '2026-08-19T14:30:00Z',
    },
    {
      id: 'resp-003',
      queryId: 'qry-fin-002',
      responderId: 'usr-admin-01',
      responderName: 'Dr. Rajesh Sharma',
      responderRole: 'SCHOOL_ADMIN',
      responderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin@oakridgeacademy.edu',
      message: 'Dear Mrs. Kumar, thank you for sharing the transaction advice. Our banking portal settlement takes up to 24 hours to sync with the gateway. Our accounts desk is manually reconciling with the HDFC merchant statement today and will dispatch the receipt.',
      isStaffResponse: true,
      createdAt: '2026-08-19T09:00:00Z',
    },
    {
      id: 'resp-004',
      queryId: 'qry-adm-003',
      responderId: 'usr-admin-01',
      responderName: 'Dr. Rajesh Sharma',
      responderRole: 'SCHOOL_ADMIN',
      responderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin@oakridgeacademy.edu',
      message: 'Dear Mrs. Kumar, we have notified the transport desk. The bus route change has been approved and seat allocated on Route 12.',
      isStaffResponse: true,
      createdAt: '2026-08-18T10:00:00Z',
    },
    {
      id: 'resp-005',
      queryId: 'qry-adm-003',
      responderId: 'usr-par-01',
      responderName: 'Priya Kumar',
      responderRole: 'PARENT',
      responderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent@oakridgeacademy.edu',
      message: 'Thank you very much for the prompt turnaround!',
      isStaffResponse: false,
      createdAt: '2026-08-18T11:45:00Z',
    },
    {
      id: 'resp-006',
      queryId: 'qry-acad-005',
      responderId: 'usr-tch-02',
      responderName: 'Vikram Mehta',
      responderRole: 'SUBJECT_TEACHER',
      responderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram.mehta@oakridgeacademy.edu',
      message: 'Hi Aarav, change request granted. Please report to Chemistry Lab Room 3 on Thursday at 2:00 PM.',
      isStaffResponse: true,
      createdAt: '2026-08-16T15:00:00Z',
    },
  ];

  public async findAll(filters: QueryFilterQuery = {}): Promise<PaginatedQueriesResponse> {
    let result = [...this.queries];

    // Submitter Filter (Strict Authorization enforcement for Students/Parents)
    if (filters.submitterId) {
      result = result.filter(q => q.submitterId === filters.submitterId);
    }

    // Assignee Filter
    if (filters.assigneeId) {
      result = result.filter(q => q.assigneeId === filters.assigneeId);
    }

    // Status Filter
    if (filters.status && filters.status !== 'all') {
      result = result.filter(q => q.status === filters.status);
    }

    // Category Filter
    if (filters.category && filters.category !== 'all') {
      result = result.filter(q => q.category === filters.category);
    }

    // Priority Filter
    if (filters.priority && filters.priority !== 'all') {
      result = result.filter(q => q.priority === filters.priority);
    }

    // Date Range Filters
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom).getTime();
      result = result.filter(q => new Date(q.createdAt).getTime() >= from);
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo).getTime();
      result = result.filter(q => new Date(q.createdAt).getTime() <= to);
    }

    // Authorization-Aware Search (PRD Section 39, Rule 8)
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        item =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.submitterName.toLowerCase().includes(q) ||
          (item.assigneeName && item.assigneeName.toLowerCase().includes(q)) ||
          (item.department && item.department.toLowerCase().includes(q)) ||
          (item.tags && item.tags.some(t => t.toLowerCase().includes(q)))
      );
    }

    // Calculate Comprehensive Statistics
    const stats: QueryStats = {
      total: result.length,
      submitted: result.filter(q => q.status === 'submitted').length,
      assigned: result.filter(q => q.status === 'assigned').length,
      inProgress: result.filter(q => q.status === 'in_progress').length,
      responded: result.filter(q => q.status === 'responded').length,
      resolved: result.filter(q => q.status === 'resolved').length,
      closed: result.filter(q => q.status === 'closed').length,
      byCategory: {
        academic: result.filter(q => q.category === 'academic').length,
        administrative: result.filter(q => q.category === 'administrative').length,
        technical: result.filter(q => q.category === 'technical').length,
        financial: result.filter(q => q.category === 'financial').length,
        other: result.filter(q => q.category === 'other').length,
      },
      byPriority: {
        low: result.filter(q => q.priority === 'low').length,
        medium: result.filter(q => q.priority === 'medium').length,
        high: result.filter(q => q.priority === 'high').length,
      },
    };

    // Sorting
    const sortBy = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;

    result.sort((a, b) => {
      let valA: any = new Date(a.createdAt).getTime();
      let valB: any = new Date(b.createdAt).getTime();

      if (sortBy === 'updatedAt') {
        valA = new Date(a.updatedAt).getTime();
        valB = new Date(b.updatedAt).getTime();
      } else if (sortBy === 'priority') {
        const pMap: Record<QueryPriority, number> = { high: 3, medium: 2, low: 1 };
        valA = pMap[a.priority] || 0;
        valB = pMap[b.priority] || 0;
      } else if (sortBy === 'status') {
        valA = a.status;
        valB = b.status;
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
    const paginatedQueries = result.slice(startIndex, startIndex + limit);

    return {
      queries: paginatedQueries,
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

  public async findById(id: string): Promise<Query | undefined> {
    return this.queries.find(q => q.id === id);
  }

  public async create(
    dto: CreateQueryDTO,
    submitter: { id: string; name: string; role: string; email?: string; schoolId?: string }
  ): Promise<Query> {
    const query: Query = {
      id: `qry-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      schoolId: submitter.schoolId || 'sch-oakridge-001',
      title: dto.title,
      description: dto.description,
      category: dto.category,
      priority: dto.priority || 'medium',
      status: 'submitted',
      submitterId: submitter.id,
      submitterName: submitter.name,
      submitterRole: submitter.role,
      submitterEmail: submitter.email,
      department: dto.department || this.getDefaultDepartmentForCategory(dto.category),
      tags: dto.tags || [dto.category],
      attachments: dto.attachments || [],
      responseCount: 0,
      lastActivityAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.queries.unshift(query);
    return query;
  }

  public async update(id: string, updates: Partial<Query>): Promise<Query> {
    const index = this.queries.findIndex(q => q.id === id);
    if (index === -1) throw new Error('Query not found');

    this.queries[index] = {
      ...this.queries[index],
      ...updates,
      updatedAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
    };
    return this.queries[index];
  }

  public async delete(id: string): Promise<boolean> {
    const index = this.queries.findIndex(q => q.id === id);
    if (index === -1) return false;
    this.queries.splice(index, 1);
    this.responses = this.responses.filter(r => r.queryId !== id);
    return true;
  }

  public async createResponse(
    queryId: string,
    responder: { id: string; name: string; role: string; avatarUrl?: string },
    message: string,
    attachments?: any[],
    isStaffResponse = false
  ): Promise<QueryResponse> {
    const response: QueryResponse = {
      id: `resp-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      queryId,
      responderId: responder.id,
      responderName: responder.name,
      responderRole: responder.role,
      responderAvatar: responder.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(responder.name)}`,
      message,
      attachments: attachments || [],
      isStaffResponse,
      createdAt: new Date().toISOString(),
    };

    this.responses.push(response);

    // Update query response count & lastActivityAt
    const qIndex = this.queries.findIndex(q => q.id === queryId);
    if (qIndex !== -1) {
      this.queries[qIndex].responseCount = (this.queries[qIndex].responseCount || 0) + 1;
      this.queries[qIndex].lastActivityAt = new Date().toISOString();
      this.queries[qIndex].updatedAt = new Date().toISOString();
    }

    return response;
  }

  public async findResponsesByQueryId(queryId: string): Promise<QueryResponse[]> {
    return this.responses
      .filter(r => r.queryId === queryId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  private getDefaultDepartmentForCategory(category: QueryCategory): string {
    switch (category) {
      case 'academic':
        return 'Academic Department';
      case 'financial':
        return 'Finance & Accounts Office';
      case 'administrative':
        return 'Administrative Services';
      case 'technical':
        return 'IT & Systems Support';
      default:
        return 'General Helpdesk';
    }
  }
}

export const queryRepository = new QueryRepository();
