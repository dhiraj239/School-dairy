import React, { useState, useEffect } from 'react';
import { NotesService } from '../../services/notesService';
import { ClassroomNote } from '../../../../backend/src/modules/classroom-notes/types.js';
import { StructureService } from '../../services/structureService';
import { useAuth } from '../../store/authStore';
import { FileText, Search, Paperclip, Download } from 'lucide-react';

export default function StudentNotesView() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<ClassroomNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjects, setSubjects] = useState<any[]>([]);
  
  useEffect(() => {
    fetchData();
  }, [user, searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [notesRes, subjectsRes] = await Promise.all([
        NotesService.getNotes({ searchTerm }),
        StructureService.getSubjects(user?.schoolId || '')
      ]);
      setNotes(notesRes);
      setSubjects(subjectsRes);
    } catch (err) {
      console.warn('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Classroom Notes</h2>
        <p className="text-sm text-slate-400">View notes and study materials shared by your teachers.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="relative max-w-md mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Search materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading notes...</div>
        ) : notes.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-xl">
            <FileText className="w-8 h-8 text-slate-500 mx-auto mb-3" />
            <h3 className="text-slate-300 font-medium">No materials yet</h3>
            <p className="text-slate-500 text-sm mt-1">Your teachers haven't uploaded any notes matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map(note => (
              <div key={note.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col h-full hover:border-slate-600 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-white pr-2 leading-tight">{note.title}</h3>
                </div>
                <div className="text-xs text-slate-400 mb-3 flex items-center gap-2">
                  <span className="bg-slate-700 px-2 py-0.5 rounded text-slate-300">{note.date}</span>
                  <span className="text-indigo-400 font-medium">{subjects.find(s => s.id === note.subjectId)?.name || note.subjectId}</span>
                </div>
                <p className="text-sm text-slate-300 mb-4 flex-1">
                  {note.description || <span className="italic text-slate-500">No description provided</span>}
                </p>
                
                {note.attachments && note.attachments.length > 0 && (
                  <div className="pt-3 border-t border-slate-700/50 mt-auto">
                    <p className="text-xs font-medium text-slate-400 mb-2">Attachments</p>
                    <div className="space-y-2">
                      {note.attachments.map((att, i) => (
                        <button key={i} className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 transition group text-left">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="text-xs text-slate-300 truncate">Attachment {i + 1}</span>
                          </div>
                          <Download className="w-3.5 h-3.5 text-slate-500 group-hover:text-white shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}