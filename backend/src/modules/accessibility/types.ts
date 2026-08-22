/**
 * @file Accessibility & Responsive Audit Types (Stage 23)
 * @module @school-diary/backend/modules/accessibility/types
 */

export interface AccessibilityAuditItem {
  id: string;
  category: 'KEYBOARD_NAVIGATION' | 'SCREEN_READER' | 'COLOR_CONTRAST' | 'FORM_ACCESSIBILITY' | 'RESPONSIVE_DESIGN' | 'TOUCH_TARGETS';
  title: string;
  description: string;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  wcagCriterion: string;
  details: string;
  remediated: boolean;
  executedAt: string;
}

export interface AccessibilityReport {
  summary: {
    totalChecks: number;
    passed: number;
    warnings: number;
    failed: number;
    wcagCompliance: string; // e.g., 'WCAG 2.1 AA Compliant'
  };
  audits: AccessibilityAuditItem[];
  generatedAt: string;
}
