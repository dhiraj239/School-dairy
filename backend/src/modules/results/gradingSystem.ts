/**
 * @file Grading System & Calculation Engine
 * @module @school-diary/backend/modules/results/gradingSystem
 * @description Standardized grading scale calculation (CBSE 9-Point Scale & GPA), result statistics, and pass/fail logic (PRD Section 35, 68).
 */

import { GradingScaleBand, StudentSubjectReportItem } from './types.js';

export class GradingSystem {
  /**
   * Official CBSE 9-Point Grading Scale Rubric
   */
  public static readonly CBSE_GRADING_SCALE: GradingScaleBand[] = [
    { grade: 'A1', minPercentage: 91, maxPercentage: 100, gradePoint: 10.0, description: 'Outstanding Academic Performance' },
    { grade: 'A2', minPercentage: 81, maxPercentage: 90.99, gradePoint: 9.0, description: 'Excellent / Very Good' },
    { grade: 'B1', minPercentage: 71, maxPercentage: 80.99, gradePoint: 8.0, description: 'Good / Above Average' },
    { grade: 'B2', minPercentage: 61, maxPercentage: 70.99, gradePoint: 7.0, description: 'Commendable Performance' },
    { grade: 'C1', minPercentage: 51, maxPercentage: 60.99, gradePoint: 6.0, description: 'Satisfactory / Average' },
    { grade: 'C2', minPercentage: 41, maxPercentage: 50.99, gradePoint: 5.0, description: 'Fair / Needs Moderate Guidance' },
    { grade: 'D',  minPercentage: 33, maxPercentage: 40.99, gradePoint: 4.0, description: 'Marginal Pass' },
    { grade: 'E1', minPercentage: 21, maxPercentage: 32.99, gradePoint: 0.0, description: 'Needs Improvement / Compartment' },
    { grade: 'E2', minPercentage: 0,  maxPercentage: 20.99, gradePoint: 0.0, description: 'Unsatisfactory / Failed' },
  ];

  /**
   * Calculate Grade, Grade Point, and Remarks for a given percentage
   */
  public static calculateGrade(percentage: number): { grade: string; gradePoint: number; description: string } {
    if (isNaN(percentage) || percentage < 0) {
      return { grade: 'E2', gradePoint: 0.0, description: 'Unsatisfactory' };
    }

    const roundedPct = Math.round(percentage * 100) / 100;

    for (const band of this.CBSE_GRADING_SCALE) {
      if (roundedPct >= band.minPercentage && roundedPct <= band.maxPercentage + 0.01) {
        return {
          grade: band.grade,
          gradePoint: band.gradePoint,
          description: band.description,
        };
      }
    }

    return { grade: 'E2', gradePoint: 0.0, description: 'Unsatisfactory / Failed' };
  }

  /**
   * Determine single subject pass status based on passing marks
   */
  public static isSubjectPassed(marksObtained: number | null, passingMarks: number, isAbsent: boolean): boolean {
    if (isAbsent || marksObtained === null) return false;
    return marksObtained >= passingMarks;
  }

  /**
   * Calculate overall student performance summary across multiple subjects
   */
  public static calculateOverallReport(
    subjects: StudentSubjectReportItem[],
    passingPercentageThreshold: number = 33
  ): {
    totalMaxMarks: number;
    totalMarksObtained: number;
    overallPercentage: number;
    overallGrade: string;
    overallGPA: number;
    overallResult: 'PASS' | 'FAIL' | 'COMPARTMENT' | 'WITHHELD';
    totalPassedSubjects: number;
    totalFailedSubjects: number;
    teacherRemarks: string;
  } {
    let totalMax = 0;
    let totalObtained = 0;
    let totalGradePoints = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    let absentSubjectsCount = 0;

    for (const s of subjects) {
      totalMax += s.maxMarks;
      if (s.isAbsent) {
        absentSubjectsCount++;
        totalFailed++;
      } else if (s.marksObtained !== null) {
        totalObtained += s.marksObtained;
        totalGradePoints += s.gradePoint;
        if (s.isPassed) {
          totalPassed++;
        } else {
          totalFailed++;
        }
      } else {
        totalFailed++;
      }
    }

    const overallPercentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 10000) / 100 : 0;
    const overallGPA = subjects.length > 0 ? Math.round((totalGradePoints / subjects.length) * 10) / 10 : 0;
    const gradeInfo = this.calculateGrade(overallPercentage);

    // Determine overall result
    let overallResult: 'PASS' | 'FAIL' | 'COMPARTMENT' | 'WITHHELD' = 'PASS';

    if (absentSubjectsCount === subjects.length) {
      overallResult = 'WITHHELD';
    } else if (totalFailed >= 2 || overallPercentage < passingPercentageThreshold) {
      overallResult = 'FAIL';
    } else if (totalFailed === 1) {
      overallResult = 'COMPARTMENT';
    } else {
      overallResult = 'PASS';
    }

    // Generate intelligent academic performance remark
    let teacherRemarks = 'Demonstrates steady academic engagement. Keep striving for excellence.';
    if (overallResult === 'WITHHELD') {
      teacherRemarks = 'Result withheld due to absence across examination papers.';
    } else if (overallPercentage >= 90) {
      teacherRemarks = 'Exemplary academic brilliance! Mastered core competencies across all theoretical and practical domains.';
    } else if (overallPercentage >= 80) {
      teacherRemarks = 'Commendable performance with high conceptual clarity. Great aptitude in problem-solving.';
    } else if (overallPercentage >= 70) {
      teacherRemarks = 'Good consistent performance. Regular revision in analytical areas will elevate scores higher.';
    } else if (overallPercentage >= 60) {
      teacherRemarks = 'Fair performance. Needs dedicated practice in weaker subject chapters.';
    } else if (overallResult === 'COMPARTMENT') {
      teacherRemarks = 'Eligible for compartment supplementary examination. Recommended remedial study sessions.';
    } else if (overallResult === 'FAIL') {
      teacherRemarks = 'Urgent academic intervention required. Please schedule a parent-teacher consultation.';
    }

    return {
      totalMaxMarks: totalMax,
      totalMarksObtained: totalObtained,
      overallPercentage,
      overallGrade: gradeInfo.grade,
      overallGPA,
      overallResult,
      totalPassedSubjects: totalPassed,
      totalFailedSubjects: totalFailed,
      teacherRemarks,
    };
  }
}
