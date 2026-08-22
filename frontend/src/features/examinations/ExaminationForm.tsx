/**
 * @file Examination Creator & Editor Form Component
 * @module @school-diary/frontend/features/examinations/ExaminationForm
 * @description Comprehensive multi-step form for configuring examinations, subject-wise paper timetables, invigilation duties, and rules (PRD Section 34, 45, 85).
 */

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Award,
  BookOpen,
  User,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import {
  Examination,
  CreateExaminationDTO,
  UpdateExaminationDTO,
  CreateSubjectScheduleDTO,
  ExamType,
  ExamStatus,
  ExaminationService,
} from '../../services/examinationService.js';

interface Props {
  initialExam?: Examination | null;
  onSave: (savedExam: Examination) => void;
  onCancel: () => void;
}

interface AvailableSubject {
  id: string;
  name: string;
  code: string;
}

interface AvailableTeacher {
  id: string;
  fullName: string;
}

export const ExaminationForm: React.FC<Props> = ({ initialExam, onSave, onCancel }) => {
  const isEditing = !!initialExam;

  // Form State
  const [name, setName] = useState(initialExam?.name || '');
  const [examType, setExamType] = useState<ExamType>(initialExam?.examType || 'TERM_EXAM');
  const [description, setDescription] = useState(initialExam?.description || '');
  const [academicYearId, setAcademicYearId] = useState(initialExam?.academicYearId || 'ay-oakridge-2025');
  const [classId, setClassId] = useState(initialExam?.classId || 'cls-oak-10');
  const [startDate, setStartDate] = useState(initialExam?.startDate || '2026-09-10');
  const [endDate, setEndDate] = useState(initialExam?.endDate || '2026-09-22');
  const [passingPercentage, setPassingPercentage] = useState(initialExam?.passingPercentage || 35);
  const [isPublished, setIsPublished] = useState(initialExam ? initialExam.isPublished : true);
  const [instructions, setInstructions] = useState(
    initialExam?.instructions ||
      '1. Students must arrive 20 minutes prior to paper commencement.\n2. Standard school uniform and ID badges are mandatory.\n3. Electronic devices and smart watches are strictly prohibited.'
  );
  const [generalRules, setGeneralRules] = useState<string[]>(
    initialExam?.generalRules && initialExam.generalRules.length > 0
      ? initialExam.generalRules
      : [
          'Mandatory School Uniform and ID Card',
          'Only transparent pencil pouches allowed',
          'No exchange of stationery items inside hall',
          'Minimum 75% overall attendance prerequisite',
        ]
  );
  const [newRuleInput, setNewRuleInput] = useState('');

  // Subject Schedule State
  const [schedule, setSchedule] = useState<CreateSubjectScheduleDTO[]>(
    initialExam?.schedule && initialExam.schedule.length > 0
      ? initialExam.schedule.map((p) => ({
          subjectId: p.subjectId,
          subjectName: p.subjectName,
          subjectCode: p.subjectCode,
          examDate: p.examDate,
          startTime: p.startTime,
          endTime: p.endTime,
          roomNumber: p.roomNumber,
          invigilatorTeacherId: p.invigilatorTeacherId,
          invigilatorTeacherName: p.invigilatorTeacherName,
          maxMarks: p.maxMarks,
          passingMarks: p.passingMarks,
          syllabusDescription: p.syllabusDescription,
          allowedMaterials: p.allowedMaterials,
          notes: p.notes,
        }))
      : [
          {
            subjectId: 'sbj-oak-10-math',
            subjectName: 'Mathematics',
            subjectCode: 'MATH-10',
            examDate: '2026-09-10',
            startTime: '09:30',
            endTime: '12:30',
            roomNumber: 'Examination Hall A',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Chapters 1-6: Real Numbers, Polynomials, Linear Equations, Quadratic Equations, Triangles.',
            allowedMaterials: ['Geometry Box', 'Transparent Scale', 'Pencils'],
          },
          {
            subjectId: 'sbj-oak-10-sci',
            subjectName: 'Science & Lab',
            subjectCode: 'SCI-10',
            examDate: '2026-09-14',
            startTime: '09:30',
            endTime: '12:30',
            roomNumber: 'Examination Hall A',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Chemical Reactions, Acids & Bases, Life Processes, Light Reflection.',
            allowedMaterials: ['Blue/Black Pens', 'Pencils'],
          },
        ]
  );

  // Available metadata options
  const availableClasses = [
    { id: 'cls-oak-10', name: 'Class 10' },
    { id: 'cls-oak-09', name: 'Class 9' },
    { id: 'cls-oak-06', name: 'Class 6' },
  ];

  const availableAcademicYears = [
    { id: 'ay-oakridge-2025', name: 'Academic Session 2025-2027 (Active)' },
    { id: 'ay-oakridge-2024', name: 'Academic Session 2024-2025 (Archived)' },
  ];

  const classSubjectDirectory: Record<string, AvailableSubject[]> = {
    'cls-oak-10': [
      { id: 'sbj-oak-10-math', name: 'Mathematics', code: 'MATH-10' },
      { id: 'sbj-oak-10-sci', name: 'Science & Lab', code: 'SCI-10' },
      { id: 'sbj-oak-10-eng', name: 'English Language & Literature', code: 'ENG-10' },
      { id: 'sbj-oak-10-soc', name: 'Social Science', code: 'SOC-10' },
      { id: 'sbj-oak-10-comp', name: 'Information Technology', code: 'IT-10' },
      { id: 'sbj-oak-10-hin', name: 'Hindi Course A', code: 'HIN-10' },
    ],
    'cls-oak-09': [
      { id: 'sbj-oak-09-math', name: 'Mathematics 9', code: 'MATH-09' },
      { id: 'sbj-oak-09-sci', name: 'Science 9', code: 'SCI-09' },
      { id: 'sbj-oak-09-eng', name: 'English 9', code: 'ENG-09' },
      { id: 'sbj-oak-09-soc', name: 'Social Science 9', code: 'SOC-09' },
    ],
    'cls-oak-06': [
      { id: 'sbj-oak-06-math', name: 'Mathematics 6', code: 'MATH-06' },
      { id: 'sbj-oak-06-sci', name: 'General Science 6', code: 'SCI-06' },
      { id: 'sbj-oak-06-eng', name: 'English 6', code: 'ENG-06' },
    ],
  };

  const availableTeachers: AvailableTeacher[] = [
    { id: 'tch-vikram-02', fullName: 'Vikram Mehta' },
    { id: 'tch-ananya-01', fullName: 'Ananya Sen' },
    { id: 'tch-priya-03', fullName: 'Priya Sharma' },
    { id: 'tch-rahul-04', fullName: 'Rahul Verma' },
  ];

  const currentSubjects = classSubjectDirectory[classId] || classSubjectDirectory['cls-oak-10'];

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add new paper
  const handleAddPaper = () => {
    const defaultSubject = currentSubjects[schedule.length % currentSubjects.length] || currentSubjects[0];
    setSchedule([
      ...schedule,
      {
        subjectId: defaultSubject.id,
        subjectName: defaultSubject.name,
        subjectCode: defaultSubject.code,
        examDate: startDate || '2026-09-10',
        startTime: '09:30',
        endTime: '12:30',
        roomNumber: 'Examination Hall A',
        invigilatorTeacherId: 'tch-vikram-02',
        invigilatorTeacherName: 'Vikram Mehta',
        maxMarks: 80,
        passingMarks: 27,
        syllabusDescription: '',
        allowedMaterials: ['Blue/Black Ballpoint Pens'],
      },
    ]);
  };

  // Remove paper
  const handleRemovePaper = (index: number) => {
    setSchedule(schedule.filter((_, i) => i !== index));
  };

  // Update paper field
  const handlePaperChange = (index: number, field: keyof CreateSubjectScheduleDTO, value: any) => {
    const updated = [...schedule];
    const paper = { ...updated[index], [field]: value };

    if (field === 'subjectId') {
      const found = currentSubjects.find((s) => s.id === value);
      if (found) {
        paper.subjectName = found.name;
        paper.subjectCode = found.code;
      }
    }

    if (field === 'invigilatorTeacherId') {
      const teacher = availableTeachers.find((t) => t.id === value);
      if (teacher) {
        paper.invigilatorTeacherName = teacher.fullName;
      }
    }

    if (field === 'maxMarks') {
      const max = Number(value) || 0;
      paper.passingMarks = Math.ceil(max * (passingPercentage / 100));
    }

    updated[index] = paper;
    setSchedule(updated);
  };

  // Add rule
  const handleAddRule = () => {
    if (newRuleInput.trim()) {
      setGeneralRules([...generalRules, newRuleInput.trim()]);
      setNewRuleInput('');
    }
  };

  // Remove rule
  const handleRemoveRule = (index: number) => {
    setGeneralRules(generalRules.filter((_, i) => i !== index));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    // Basic client checks
    if (!name.trim()) {
      setFieldErrors({ name: 'Examination title is required' });
      return;
    }
    if (startDate > endDate) {
      setFieldErrors({ endDate: 'End date cannot be earlier than start date' });
      return;
    }
    if (schedule.length === 0) {
      setFormError('At least one subject paper must be scheduled for this examination.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing && initialExam) {
        const payload: UpdateExaminationDTO = {
          name,
          examType,
          description,
          classId,
          academicYearId,
          startDate,
          endDate,
          passingPercentage,
          isPublished,
          instructions,
          generalRules,
          schedule,
        };
        const updated = await ExaminationService.updateExamination(initialExam.id, payload);
        onSave(updated);
      } else {
        const payload: CreateExaminationDTO = {
          name,
          examType,
          description,
          classId,
          academicYearId,
          startDate,
          endDate,
          passingPercentage,
          isPublished,
          instructions,
          generalRules,
          schedule,
        };
        const created = await ExaminationService.createExamination(payload);
        onSave(created);
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to save examination schedule');
      if (err.errors) {
        setFieldErrors(err.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-slate-900 rounded-2xl border border-slate-800 p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            {isEditing ? `Edit Examination: ${initialExam.name}` : 'Schedule New Examination'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure examination identity, target classes, date horizons, and subject paper timetable.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {formError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* Section 1: Core Parameters */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
          <span>1. Examination Identity & Scope</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Examination Title *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Class 10 Mid-Term Examination 2026"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm"
              required
            />
            {fieldErrors.name && <p className="text-xs text-rose-400 mt-1">{fieldErrors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Examination Type *</label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value as ExamType)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              <option value="TERM_EXAM">Term / Mid-Term Exam</option>
              <option value="UNIT_TEST">Unit Test / Periodic Test</option>
              <option value="HALF_YEARLY">Half-Yearly Examination</option>
              <option value="ANNUAL">Annual Final Examination</option>
              <option value="MOCK_EXAM">Mock Board Examination</option>
              <option value="PRACTICAL">Practical / Lab Assessment</option>
              <option value="CLASS_TEST">Classroom Test</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Class *</label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              {availableClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Academic Session *</label>
            <select
              value={academicYearId}
              onChange={(e) => setAcademicYearId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              {availableAcademicYears.map((ay) => (
                <option key={ay.id} value={ay.id}>
                  {ay.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Passing Threshold (%)</label>
            <input
              type="number"
              value={passingPercentage}
              onChange={(e) => setPassingPercentage(Number(e.target.value))}
              min={1}
              max={100}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Examination Start Date *</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-blue-500 text-sm"
              required
            />
            {fieldErrors.startDate && <p className="text-xs text-rose-400 mt-1">{fieldErrors.startDate}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Examination End Date *</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-blue-500 text-sm"
              required
            />
            {fieldErrors.endDate && <p className="text-xs text-rose-400 mt-1">{fieldErrors.endDate}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description & Scope Overview</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Provide context on syllabus scope and assessment objectives..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>

          <div className="md:col-span-2 flex items-center gap-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <input
              type="checkbox"
              id="isPublishedToggle"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700 focus:ring-blue-500"
            />
            <label htmlFor="isPublishedToggle" className="text-sm text-slate-200 cursor-pointer">
              <span className="font-semibold text-white">Publish Examination Immediately</span> — When published, this
              timetable is visible to teachers, enrolled students, and parents, and automated notifications are
              dispatched.
            </label>
          </div>
        </div>
      </div>

      {/* Section 2: Subject Papers Timetable Builder */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
              <span>2. Subject Papers Timetable ({schedule.length} Papers)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Specify date, time windows, exam hall, invigilators, and syllabus for each subject paper.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddPaper}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Paper</span>
          </button>
        </div>

        <div className="space-y-4">
          {schedule.map((paper, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 relative">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-mono">
                    {idx + 1}
                  </span>
                  Paper #{idx + 1} Configuration
                </span>

                {schedule.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePaper(idx)}
                    className="p-1 rounded text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                    title="Remove paper"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Subject Selector */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Subject *</label>
                  <select
                    value={paper.subjectId}
                    onChange={(e) => handlePaperChange(idx, 'subjectId', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                  >
                    {currentSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Exam Date */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Date (YYYY-MM-DD) *</label>
                  <input
                    type="date"
                    value={paper.examDate}
                    onChange={(e) => handlePaperChange(idx, 'examDate', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                {/* Start Time */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Start Time (HH:mm) *</label>
                  <input
                    type="time"
                    value={paper.startTime}
                    onChange={(e) => handlePaperChange(idx, 'startTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                {/* End Time */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">End Time (HH:mm) *</label>
                  <input
                    type="time"
                    value={paper.endTime}
                    onChange={(e) => handlePaperChange(idx, 'endTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                {/* Hall / Room */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Hall / Room Number</label>
                  <input
                    type="text"
                    value={paper.roomNumber || ''}
                    onChange={(e) => handlePaperChange(idx, 'roomNumber', e.target.value)}
                    placeholder="e.g. Hall A (Rooms 201-204)"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Invigilator Teacher */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Assigned Invigilator</label>
                  <select
                    value={paper.invigilatorTeacherId || ''}
                    onChange={(e) => handlePaperChange(idx, 'invigilatorTeacherId', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="">-- Select Teacher --</option>
                    {availableTeachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Max Marks */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Max Marks *</label>
                  <input
                    type="number"
                    value={paper.maxMarks}
                    onChange={(e) => handlePaperChange(idx, 'maxMarks', Number(e.target.value))}
                    min={1}
                    max={200}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                {/* Passing Marks */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Passing Marks *</label>
                  <input
                    type="number"
                    value={paper.passingMarks}
                    onChange={(e) => handlePaperChange(idx, 'passingMarks', Number(e.target.value))}
                    min={0}
                    max={paper.maxMarks}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                {/* Syllabus Description */}
                <div className="sm:col-span-2 md:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Syllabus Outline & Key Topics</label>
                  <input
                    type="text"
                    value={paper.syllabusDescription || ''}
                    onChange={(e) => handlePaperChange(idx, 'syllabusDescription', e.target.value)}
                    placeholder="e.g. Chapters 1-6: Real numbers, Polynomials, Linear equations, Triangles..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Guidelines & Rules */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
          <span>3. Instructions & Code of Conduct</span>
        </h3>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Candidate General Instructions</label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Examination Rules List</label>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="text"
              value={newRuleInput}
              onChange={(e) => setNewRuleInput(e.target.value)}
              placeholder="Add specific exam hall rule..."
              className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRule();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddRule}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              Add Rule
            </button>
          </div>

          <div className="space-y-1.5">
            {generalRules.map((rule, rIdx) => (
              <div
                key={rIdx}
                className="flex items-center justify-between px-3 py-2 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-300"
              >
                <span>• {rule}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRule(rIdx)}
                  className="text-rose-400 hover:text-rose-300 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-colors"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors flex items-center gap-2 shadow-lg shadow-blue-600/20"
        >
          {isSubmitting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
          <span>{isEditing ? 'Save Examination Changes' : 'Schedule Examination'}</span>
        </button>
      </div>
    </form>
  );
};
