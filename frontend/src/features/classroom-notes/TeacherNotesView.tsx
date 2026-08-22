import React, { useState, useEffect } from 'react';
import { NotesService } from '../../services/notesService';
import { ClassroomNote } from '../../../../backend/src/modules/classroom-notes/types.js';
import { StructureService } from '../../services/structureService';
import { useAuth } from '../../store/authStore';
import { Plus, Edit, Trash2, Paperclip, FileText, Search, X } from 'lucide-react';

export default function TeacherNotesView() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<ClassroomNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Data for creation
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<ClassroomNote | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  
  useEffect(() => {
    fetchData();
  }, [user, searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [notesRes, classesRes, subjectsRes, teachersRes] = await Promise.all([
        NotesService.getNotes({ searchTerm }),
        StructureService.getClasses(user?.schoolId || ''),
        StructureService.getSubjects(user?.schoolId || ''),
        StructureService.getTeachers(user?.schoolId || '')
      ]);
      setNotes(notesRes);
      
      const isAdmin = user?.roleCode === 'SUPER_ADMIN' || user?.roleCode === 'SCHOOL_ADMIN';
      
      if (isAdmin) {
        setClasses(classesRes);
        setSubjects(subjectsRes);
      } else {
        const currentTeacher = teachersRes.find(t => t.userId === user?.id);
        if (currentTeacher) {
          const assignmentsRes = await StructureService.getTeacherAssignments({ teacherId: currentTeacher.id });
          const uniqueClassIds = [...new Set(assignmentsRes.map((a: any) => a.classId))];
          const uniqueSubjectIds = [...new Set(assignmentsRes.filter((a: any) => a.subjectId).map((a: any) => a.subjectId))];
          
          setClasses(classesRes.filter((c: any) => uniqueClassIds.includes(c.id)));
          setSubjects(subjectsRes.filter((s: any) => uniqueSubjectIds.includes(s.id)));
        } else {
          setClasses([]);
          setSubjects([]);
        }
      }
      
    } catch (err) {
      console.warn('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (note?: ClassroomNote) => {
    if (note) {
      setEditingNote(note);
      setFormData({
        title: note.title,
        description: note.description || '',
        classId: note.classId,
        subjectId: note.subjectId,
        date: note.date
      });
    } else {
      setEditingNote(null);
      setFormData({
        title: '',
        description: '',
        classId: classes[0]?.id || '',
        subjectId: subjects[0]?.id || '',
        date: new Date().toISOString().split('T')[0]
      });
    }
    setFiles([]);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let attachmentIds: string[] = editingNote ? [...editingNote.attachments] : [];
      
      // Upload new files
      for (const file of files) {
        const uploadedFile = await NotesService.uploadFile(file);
        attachmentIds.push(uploadedFile.id);
      }
      
      if (editingNote) {
        await NotesService.updateNote(editingNote.id, {
          title: formData.title,
          description: formData.description,
          attachments: attachmentIds
        });
      } else {
        await NotesService.createNote({
          ...formData,
          attachments: attachmentIds
        });
      }
      
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to save note');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await NotesService.deleteNote(id);
      fetchData();
    } catch (err: any) {
      console.warn(err);
      // alert might also be blocked, so we just log it or we could add a toast
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-white">My Classroom Notes</h2>
          <p className="text-sm text-slate-400">Manage notes and materials for your classes.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4 inline-block mr-2" />
          Create Note
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="relative max-w-md mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading notes...</div>
        ) : notes.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-xl">
            <FileText className="w-8 h-8 text-slate-500 mx-auto mb-3" />
            <h3 className="text-slate-300 font-medium">No notes found</h3>
            <p className="text-slate-500 text-sm mt-1">Create your first note to share with your students.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map(note => (
              <div key={note.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col h-full hover:border-slate-600 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-white truncate pr-2" title={note.title}>{note.title}</h3>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openModal(note)} className="p-1.5 text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 rounded-md transition-colors">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(note.id)} className="p-1.5 text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 rounded-md transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-slate-400 mb-3 flex items-center gap-2">
                  <span className="bg-slate-700 px-2 py-0.5 rounded text-slate-300">{note.date}</span>
                  {note.attachments?.length > 0 && (
                    <span className="flex items-center gap-1 text-slate-400"><Paperclip className="w-3 h-3" /> {note.attachments.length}</span>
                  )}
                </div>
                <p className="text-sm text-slate-300 line-clamp-3 mb-4 flex-1 break-words">
                  {note.description || <span className="italic text-slate-500">No description provided</span>}
                </p>
                <div className="text-xs text-slate-500 pt-3 border-t border-slate-700/50 mt-auto flex justify-between">
                  <span>Class: {classes.find(c => c.id === note.classId)?.name || note.classId}</span>
                  <span>{subjects.find(s => s.id === note.subjectId)?.name || note.subjectId}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-800">
              <h3 className="font-semibold text-white">{editingNote ? 'Edit Note' : 'Create Note'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              
              {!editingNote && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Class *</label>
                    <select required value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                      <option value="">Select Class</option>
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Subject *</label>
                    <select required value={formData.subjectId} onChange={e => setFormData({...formData, subjectId: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                      <option value="">Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
              )}
              
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Date</label>
                <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none"></textarea>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Attachments</label>
                <input type="file" multiple onChange={e => setFiles(Array.from(e.target.files || []))} className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20" />
                {editingNote && editingNote.attachments.length > 0 && (
                  <p className="text-xs text-slate-500 mt-2">Note: This will add to existing attachments. (Currently {editingNote.attachments.length} attached)</p>
                )}
              </div>
              
              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition">Cancel</button>
                <button type="submit" disabled={uploading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50">
                  {uploading ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}