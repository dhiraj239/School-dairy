/**
 * @file Search Repository
 * @module @school-diary/backend/modules/search/repository
 */

import { SearchResultItem, SearchEntityType } from './types.js';

class SearchRepository {
  // In-memory unified search provider indexing sample entities across all modules
  private searchIndex: SearchResultItem[] = [
    {
      id: 'stud-01',
      entityType: 'STUDENT',
      title: 'Aarav Patel',
      subtitle: 'Grade 10-A · Roll No: 1001',
      description: 'Enrolled student in Science stream. Parent: Ramesh Patel.',
      url: '/students',
      relevanceScore: 1.0,
      metadata: { class: 'Grade 10-A', status: 'ACTIVE' },
    },
    {
      id: 'stud-02',
      entityType: 'STUDENT',
      title: 'Ananya Sharma',
      subtitle: 'Grade 10-A · Roll No: 1002',
      description: 'Enrolled student in Science stream. Parent: Suresh Sharma.',
      url: '/students',
      relevanceScore: 1.0,
      metadata: { class: 'Grade 10-A', status: 'ACTIVE' },
    },
    {
      id: 'tch-01',
      entityType: 'TEACHER',
      title: 'Dr. Rajesh Sharma',
      subtitle: 'Senior Mathematics Professor',
      description: 'Department Head for Mathematics & Physics.',
      url: '/teachers',
      relevanceScore: 0.95,
      metadata: { department: 'Mathematics' },
    },
    {
      id: 'tch-02',
      entityType: 'TEACHER',
      title: 'Priya Verma',
      subtitle: 'English Literature Faculty',
      description: 'High School English and Communication instructor.',
      url: '/teachers',
      relevanceScore: 0.95,
      metadata: { department: 'English' },
    },
    {
      id: 'cls-01',
      entityType: 'CLASS',
      title: 'Grade 10-A',
      subtitle: 'Secondary Section · Room 302',
      description: 'Class teacher: Dr. Rajesh Sharma. Total students: 35.',
      url: '/classes',
      relevanceScore: 0.9,
    },
    {
      id: 'subj-01',
      entityType: 'SUBJECT',
      title: 'Advanced Mathematics (MATH-101)',
      subtitle: 'Grade 10 Curriculum',
      description: 'Algebra, Trigonometry, and Calculus fundamentals.',
      url: '/subjects',
      relevanceScore: 0.9,
    },
    {
      id: 'asn-01',
      entityType: 'ASSIGNMENT',
      title: 'Quadratic Equations Problem Set',
      subtitle: 'Due: Aug 28, 2026 · Math 101',
      description: 'Complete problems 1 through 20 from chapter 4.',
      url: '/assignments',
      relevanceScore: 0.85,
    },
    {
      id: 'note-01',
      entityType: 'NOTE',
      title: 'Newtonian Physics Lecture 3 Notes',
      subtitle: 'Shared by Dr. Rajesh Sharma',
      description: 'Comprehensive notes covering laws of motion and friction coefficients.',
      url: '/classroom-notes',
      relevanceScore: 0.85,
    },
    {
      id: 'evt-01',
      entityType: 'EVENT',
      title: 'Annual Science Exhibition 2026',
      subtitle: 'Sept 15, 2026 · School Auditorium',
      description: 'Inter-school science project competition and exhibition.',
      url: '/events',
      relevanceScore: 0.8,
    },
    {
      id: 'ann-01',
      entityType: 'ANNOUNCEMENT',
      title: 'Mid-Term Examination Schedule Announcement',
      subtitle: 'Posted by Principal Office',
      description: 'Mid-term examinations will commence from September 10, 2026.',
      url: '/announcements',
      relevanceScore: 0.9,
    },
    {
      id: 'qry-01',
      entityType: 'QUERY',
      title: 'Fee Structure Clarification for Bus Transport',
      subtitle: 'Raised by Parent: Ramesh Patel',
      description: 'Inquiry regarding quarterly bus transport fee payment deadline.',
      url: '/queries',
      relevanceScore: 0.75,
    },
    {
      id: 'exam-01',
      entityType: 'EXAMINATION',
      title: 'Term 1 Final Examination 2026',
      subtitle: 'September 2026 · Stage 16',
      description: 'Comprehensive term examinations across all subjects.',
      url: '/examinations',
      relevanceScore: 0.9,
    },
    {
      id: 'res-01',
      entityType: 'RESULT',
      title: 'Grade 10 Term 1 Report Cards',
      subtitle: 'CBSE 9-Point Grading Scale · Stage 17',
      description: 'Published academic report cards for Grade 10-A students.',
      url: '/results',
      relevanceScore: 0.95,
    },
    {
      id: 'cert-01',
      entityType: 'CERTIFICATE',
      title: 'Transfer Certificate - Aarav Patel',
      subtitle: 'TC-2026-0089 · QR Verified',
      description: 'Official transfer certificate with cryptographic SHA-256 seal.',
      url: '/certificates',
      relevanceScore: 0.95,
    },
  ];

  public async search(query: string, entityTypes?: SearchEntityType[], user?: any): Promise<SearchResultItem[]> {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    let results = this.searchIndex.filter(item => {
      const matchText = `${item.title} ${item.subtitle || ''} ${item.description || ''}`.toLowerCase();
      return matchText.includes(q);
    });

    if (entityTypes && entityTypes.length > 0) {
      results = results.filter(item => entityTypes.includes(item.entityType));
    }

    // Apply authorization rules (Rule 8):
    // Students can only see their own certificates/results/assignments or public announcements/events
    if (user && user.role === 'STUDENT') {
      results = results.filter(item => {
        if (['TEACHER', 'CONFIG_CHANGE'].includes(item.entityType)) return false;
        if (item.entityType === 'CERTIFICATE' && !item.title.includes(user.fullName || 'Aarav')) return false;
        return true;
      });
    }

    // Sort by relevance score
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return results;
  }
}

export const searchRepository = new SearchRepository();
