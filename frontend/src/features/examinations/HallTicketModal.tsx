/**
 * @file Student Examination Hall Ticket / Admit Card Component
 * @module @school-diary/frontend/features/examinations/HallTicketModal
 * @description Renders the official printable CBSE/Institutional Hall Ticket with candidate details, timetable, and rules (PRD Section 34, 68).
 */

import React, { useState, useEffect } from 'react';
import {
  Printer,
  Download,
  X,
  Award,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Examination, ExaminationService, HallTicketItem } from '../../services/examinationService.js';

interface Props {
  examination: Examination;
  studentId?: string;
  onClose: () => void;
}

export const HallTicketModal: React.FC<Props> = ({ examination, studentId, onClose }) => {
  const [hallTicket, setHallTicket] = useState<HallTicketItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTicket = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await ExaminationService.getHallTicket(examination.id, studentId);
        setHallTicket(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load official hall ticket');
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [examination.id, studentId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden my-auto">
        {/* Modal Top Control Bar (Hidden during window.print) */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Official Examination Hall Ticket & Admit Card
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Hall Ticket Canvas */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-white text-slate-900 font-sans print:p-0">
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Generating signed hall ticket...</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm text-center">
              {error}
            </div>
          ) : hallTicket ? (
            <div className="space-y-6 max-w-3xl mx-auto border-2 border-slate-900 p-6 rounded-xl">
              {/* Institution Header */}
              <div className="text-center border-b-2 border-slate-900 pb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-900 text-white font-bold text-lg mb-2">
                  OA
                </div>
                <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
                  {hallTicket.schoolName}
                </h1>
                <p className="text-xs text-slate-600 font-medium">{hallTicket.schoolAddress}</p>
                <div className="mt-2 inline-block px-4 py-1 bg-slate-900 text-white text-xs font-bold tracking-widest uppercase rounded">
                  OFFICIAL ADMIT CARD / HALL TICKET · {hallTicket.academicYear}
                </div>
              </div>

              {/* Examination Title */}
              <div className="bg-slate-100 p-3 rounded-lg text-center font-bold text-slate-800 text-sm">
                {hallTicket.examinationName} ({ExaminationService.getExamTypeLabel(hallTicket.examType)})
              </div>

              {/* Student Credential Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs border border-slate-300 p-4 rounded-lg bg-slate-50/50">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Candidate Name</span>
                  <span className="text-sm font-extrabold text-slate-900">{hallTicket.studentName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Admission Number</span>
                  <span className="text-sm font-mono font-bold text-slate-900">{hallTicket.admissionNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Class & Section</span>
                  <span className="text-sm font-bold text-slate-900">
                    {hallTicket.className} - {hallTicket.sectionName}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Roll Number</span>
                  <span className="text-sm font-mono font-bold text-slate-900">{hallTicket.rollNumber}</span>
                </div>
              </div>

              {/* Timetable Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                  Examination Paper Schedule
                </h4>
                <div className="border border-slate-900 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-white font-bold">
                        <th className="p-2.5 border-r border-slate-700">Subject Name & Code</th>
                        <th className="p-2.5 border-r border-slate-700">Date & Day</th>
                        <th className="p-2.5 border-r border-slate-700">Time Window</th>
                        <th className="p-2.5 border-r border-slate-700">Hall/Room</th>
                        <th className="p-2.5 border-r border-slate-700 text-center">Max Marks</th>
                        <th className="p-2.5 text-center">Invigilator Sign</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300">
                      {hallTicket.schedule.map((paper, pIdx) => (
                        <tr key={pIdx} className={pIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                          <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200">
                            {paper.subjectName}
                            <span className="text-[10px] text-slate-500 font-mono ml-1.5">({paper.subjectCode})</span>
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-slate-800">
                            <span className="font-semibold">{paper.examDate}</span> ({paper.dayOfWeek})
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-slate-800 font-mono text-[11px]">
                            {paper.timing}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-slate-700">{paper.roomNumber}</td>
                          <td className="p-2.5 border-r border-slate-200 text-center font-bold text-slate-900">
                            {paper.maxMarks}
                          </td>
                          <td className="p-2.5 text-center text-slate-300">__________</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Instructions */}
              <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 space-y-2 text-[11px] text-slate-700">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 uppercase">
                  <ShieldCheck className="w-4 h-4 text-slate-900" />
                  <span>Important Candidate Instructions</span>
                </div>
                <ul className="list-disc list-inside space-y-1">
                  {hallTicket.generalRules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>

              {/* Verification & Signatures */}
              <div className="pt-8 border-t border-slate-300 grid grid-cols-2 sm:grid-cols-3 gap-6 text-center text-xs text-slate-700">
                <div>
                  <div className="h-10 border-b border-dashed border-slate-400 mb-1" />
                  <span className="font-semibold">Candidate's Signature</span>
                </div>

                <div>
                  <div className="h-10 border-b border-dashed border-slate-400 mb-1 flex items-end justify-center pb-1">
                    <span className="font-serif italic text-slate-600 font-bold">Dr. H. K. Singhal</span>
                  </div>
                  <span className="font-semibold">Controller of Examinations</span>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <div className="h-10 border-b border-dashed border-slate-400 mb-1 flex items-end justify-center pb-1">
                    <span className="font-serif italic text-slate-600 font-bold">Fr. Michael Oak</span>
                  </div>
                  <span className="font-semibold">Principal & Head of School</span>
                </div>
              </div>

              <div className="text-center text-[10px] text-slate-400 font-mono pt-2">
                Hall Ticket Issue Date: {hallTicket.issueDate} · System Generated Security ID:{' '}
                {examination.id.toUpperCase()}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
