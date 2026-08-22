import React from 'react';
import { EventsWorkbench } from '../../features/events/EventsWorkbench.js';

export const AdminEventsPage: React.FC = () => {
  const adminUser = {
    id: 'usr-admin-01',
    name: 'Dr. Rajesh Sharma',
    email: 'admin@oakridgeacademy.edu',
    roleCode: 'SCHOOL_ADMIN',
    schoolId: 'sch-oakridge-001',
  };

  return <EventsWorkbench currentUser={adminUser} />;
};

export default AdminEventsPage;
