/**
 * @file School Structure Management Page
 * @module @school-diary/frontend/pages/admin/school-structure
 * @description Admin page for School Structure Management (PRD Sections 16-26, 44, 45, 55, 82).
 */

import React from 'react';
import { SchoolStructureWorkbench } from '../../features/structure/SchoolStructureWorkbench.js';

export default function SchoolStructurePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <SchoolStructureWorkbench />
    </div>
  );
}
