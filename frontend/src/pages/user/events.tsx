import React from 'react';
import { EventsWorkbench } from '../../features/events/EventsWorkbench.js';

export const UserEventsPage: React.FC = () => {
  const studentUser = {
    id: 'usr-stu-01',
    name: 'Aarav Kumar',
    email: 'student@oakridgeacademy.edu',
    roleCode: 'STUDENT',
    schoolId: 'sch-oakridge-001',
    gradeLevel: 'Grade 10-A',
  };

  return <EventsWorkbench currentUser={studentUser} />;
};

export default UserEventsPage;
