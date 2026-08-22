/**
 * @file Frontend Utility Helper Functions
 * @module @school-diary/frontend/utils
 */

/**
 * Format ISO date string into friendly readable format
 */
export function formatDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

/**
 * Get status color classes for attendance states
 */
export function getAttendanceBadge(status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') {
  switch (status) {
    case 'PRESENT':
      return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Present' };
    case 'ABSENT':
      return { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Absent' };
    case 'LATE':
      return { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Late' };
    case 'EXCUSED':
      return { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Excused' };
  }
}
