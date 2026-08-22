import React, { useState, useEffect } from 'react';
import { TimetableService } from '../../services/timetableService.js';
import { StructureService } from '../../services/structureService.js';
import { Calendar } from 'lucide-react';
import { useAuth } from '../../store/authStore.js';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function StudentTimetableView() {
  const [entries, setEntries] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);

  useEffect(() => {
    fetchStructure();
    fetchTimetable();
  }, []);

  const fetchStructure = async () => {
    try {
      const [sub, tch] = await Promise.all([
        StructureService.getSubjects(),
        StructureService.getTeachers()
      ]);
      setSubjects(sub);
      setTeachers(tch);
    } catch (err) {
      console.warn(err);
    }
  };

  const fetchTimetable = async () => {
    try {
      const data = await TimetableService.getTimetable();
      setEntries(data);
    } catch (err) {
      console.warn(err);
    }
  };

  const getEntry = (day: string, period: number) => {
    return entries.find(e => e.dayOfWeek === day && e.period === period);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-400" />
            My Timetable
          </h2>
          <p className="text-sm text-slate-400">Your weekly class schedule.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300 border border-slate-700 rounded-lg overflow-hidden">
          <thead className="text-xs uppercase bg-slate-700/50 text-slate-400">
            <tr>
              <th className="px-4 py-3">Period / Day</th>
              {PERIODS.map(p => <th key={p} className="px-4 py-3 text-center">Period {p}</th>)}
            </tr>
          </thead>
          <tbody>
            {DAYS.map(day => (
              <tr key={day} className="border-b border-slate-800">
                <td className="px-4 py-3 font-semibold bg-slate-800/50">{day}</td>
                {PERIODS.map(p => {
                  const entry = getEntry(day, p);
                  return (
                    <td key={p} className="px-4 py-3 border-l border-slate-800 relative">
                      {entry ? (
                        <div className="text-center p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                          <div className="font-bold text-indigo-300">{subjects.find(s => s.id === entry.subjectId)?.name || entry.subjectId}</div>
                          <div className="text-xs text-slate-400 mt-1">{teachers.find(t => t.id === entry.teacherId)?.fullName || entry.teacherId}</div>
                          {entry.room && <div className="text-[10px] text-slate-500">{entry.room}</div>}
                        </div>
                      ) : (
                        <div className="h-full w-full p-2 min-h-[60px]" />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
