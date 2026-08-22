import React, { useState, useEffect } from 'react';
import { TimetableService } from '../../services/timetableService.js';
import { StructureService } from '../../services/structureService.js';
import { Calendar, Plus, Trash2, Edit } from 'lucide-react';
import { useAuth } from '../../store/authStore.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function AdminTimetableView() {
  const { user } = useAuth();
  const isAdmin = ['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user?.roleCode || '');

  const [classes, setClasses] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    academicYearId: 'ay-oakridge-2025',
    dayOfWeek: 'MONDAY',
    period: 1,
    subjectId: '',
    teacherId: '',
    startTime: '',
    endTime: '',
    room: ''
  });
  
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStructure();
  }, []);

  useEffect(() => {
    if (selectedSection) fetchTimetable();
  }, [selectedSection]);

  const fetchStructure = async () => {
    setLoading(true);
    try {
      const [cls, sec, sub, tch] = await Promise.all([
        StructureService.getClasses(),
        StructureService.getSections(),
        StructureService.getSubjects(),
        StructureService.getTeachers()
      ]);
      setClasses(cls);
      setSections(sec);
      setSubjects(sub);
      setTeachers(tch);
      if (cls.length > 0 && !selectedClass) {
        setSelectedClass(cls[0].id);
        const matchingSec = sec.filter((s: any) => s.classId === cls[0].id);
        if (matchingSec.length > 0) {
          setSelectedSection(matchingSec[0].id);
        } else if (sec.length > 0) {
          setSelectedSection(sec[0].id);
        }
      }
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const data = await TimetableService.getTimetable({ sectionId: selectedSection });
      setEntries(data);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && entries.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await TimetableService.createEntry({
        ...formData,
        classId: selectedClass,
        sectionId: selectedSection
      });
      setShowModal(false);
      fetchTimetable();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await TimetableService.deleteEntry(id);
      fetchTimetable();
    } catch (err: any) {
      alert(err.message);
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
            Class Timetables
          </h2>
          <p className="text-sm text-slate-400">Manage weekly schedules for classes.</p>
        </div>
      </div>

      <div className="flex gap-4 p-4 bg-slate-900 rounded-lg border border-slate-700">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Class</label>
          <select value={selectedClass} onChange={e => { setSelectedClass(e.target.value); setSelectedSection(''); }} className="bg-slate-800 border border-slate-700 rounded text-white text-sm px-3 py-2">
            <option value="">Select Class</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Section</label>
          <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} disabled={!selectedClass} className="bg-slate-800 border border-slate-700 rounded text-white text-sm px-3 py-2">
            <option value="">Select Section</option>
            {sections.filter(s => s.classId === selectedClass).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {selectedSection && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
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
                      <td key={p} className="px-4 py-3 border-l border-slate-800 relative group">
                        {entry ? (
                          <div className="text-center p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg relative">
                            <div className="font-bold text-indigo-300">{subjects.find(s => s.id === entry.subjectId)?.name || entry.subjectId}</div>
                            <div className="text-xs text-slate-400 mt-1">{teachers.find(t => t.id === entry.teacherId)?.fullName || entry.teacherId}</div>
                            {entry.room && <div className="text-[10px] text-slate-500">{entry.room}</div>}
                            
                            {isAdmin && (
                              <button onClick={() => handleDelete(entry.id)} className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 p-1 text-rose-400 hover:text-rose-300 bg-slate-800 rounded-full border border-slate-600 z-10 transition">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="h-full w-full flex items-center justify-center p-2 min-h-[60px]">
                            {isAdmin && (
                              <button 
                                onClick={() => { setFormData({...formData, dayOfWeek: day, period: p}); setShowModal(true); }}
                                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-400 transition"
                              >
                                <Plus className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full max-w-md">
            <h3 className="text-lg font-bold text-white mb-4">Add Timetable Entry</h3>
            {error && <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded text-sm">{error}</div>}
            
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Day</label>
                  <div className="px-3 py-2 bg-slate-900 rounded text-white">{formData.dayOfWeek}</div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Period</label>
                  <div className="px-3 py-2 bg-slate-900 rounded text-white">{formData.period}</div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Subject</label>
                <select required value={formData.subjectId} onChange={e => setFormData({...formData, subjectId: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white">
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Teacher</label>
                <select required value={formData.teacherId} onChange={e => setFormData({...formData, teacherId: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white">
                  <option value="">Select Teacher</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.fullName}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Room (Optional)</label>
                <input type="text" value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-300 hover:text-white">Cancel</button>
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
