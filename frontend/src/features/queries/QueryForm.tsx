import React, { useState } from 'react';
import { CreateQueryDTO, QueryCategory, QueryPriority, QueryAttachment } from '../../../../backend/src/modules/queries/types.js';
import {
  X,
  Send,
  Paperclip,
  Trash2,
  BookOpen,
  Building,
  Wrench,
  CreditCard,
  HelpCircle,
  AlertCircle,
  FileText,
  UploadCloud,
} from 'lucide-react';

interface QueryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateQueryDTO) => Promise<void>;
  isLoading?: boolean;
}

export const QueryForm: React.FC<QueryFormProps> = ({ isOpen, onClose, onSubmit, isLoading = false }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<QueryCategory>('academic');
  const [priority, setPriority] = useState<QueryPriority>('medium');
  const [department, setDepartment] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['General Help']);
  const [attachments, setAttachments] = useState<QueryAttachment[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories: { id: QueryCategory; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'academic', label: 'Academic', icon: <BookOpen className="w-4 h-4 text-blue-400" />, desc: 'Homework, syllabus, classes & tests' },
    { id: 'administrative', label: 'Admin & Operations', icon: <Building className="w-4 h-4 text-purple-400" />, desc: 'Bus transport, schedule, leaves & letters' },
    { id: 'technical', label: 'IT & System', icon: <Wrench className="w-4 h-4 text-emerald-400" />, desc: 'App login, passwords & sync issues' },
    { id: 'financial', label: 'Accounts & Fees', icon: <CreditCard className="w-4 h-4 text-amber-400" />, desc: 'Tuition fees, dues, challans & receipts' },
    { id: 'other', label: 'General / Other', icon: <HelpCircle className="w-4 h-4 text-slate-400" />, desc: 'Other inquiries & general requests' },
  ];

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  // Mock document attachment helper
  const handleAddMockAttachment = (type: 'pdf' | 'img') => {
    if (attachments.length >= 5) {
      setError('Maximum 5 attachments allowed');
      return;
    }
    const newAtt: QueryAttachment = type === 'pdf'
      ? {
          id: `att-${Date.now()}`,
          name: `Document_Reference_${attachments.length + 1}.pdf`,
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          size: 184500,
          mimeType: 'application/pdf',
          uploadedAt: new Date().toISOString(),
        }
      : {
          id: `att-${Date.now()}`,
          name: `Screenshot_Evidence_${attachments.length + 1}.jpg`,
          url: 'https://images.unsplash.com/photo-1584697964190-7bb9fa4c7ce0?w=600&auto=format&fit=crop&q=80',
          size: 320400,
          mimeType: 'image/jpeg',
          uploadedAt: new Date().toISOString(),
        };

    setAttachments([...attachments, newAtt]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must not exceed 10MB (PRD Section 41)');
        return;
      }
      const newAtt: QueryAttachment = {
        id: `att-${Date.now()}`,
        name: file.name,
        url: URL.createObjectURL(file),
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        uploadedAt: new Date().toISOString(),
      };
      setAttachments([...attachments, newAtt]);
      e.target.value = '';
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters long');
      return;
    }
    if (description.trim().length < 5) {
      setError('Description must be at least 5 characters long');
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        department: department.trim() || undefined,
        tags,
        attachments,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to submit query');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Submit New Query</h3>
            <p className="text-xs text-slate-400">Directly contact your school teachers or administrators</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-sm text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Category <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categories.map(cat => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500/60 ring-1 ring-blue-500/40 text-white'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 shrink-0">
                      {cat.icon}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">{cat.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 leading-tight">{cat.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Query Title / Subject <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Grade 10 Math Chapter 4 Doubt or Transport Bus Stop Update"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Priority & Department Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Urgency Priority <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as QueryPriority[]).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-all ${
                      priority === p
                        ? p === 'high'
                          ? 'bg-red-500/20 text-red-300 border-red-500/60 ring-1 ring-red-500/40'
                          : p === 'medium'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 ring-1 ring-amber-500/40'
                          : 'bg-slate-700/50 text-slate-200 border-slate-500/60 ring-1 ring-slate-500/40'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Specific Department (Optional)
              </label>
              <input
                type="text"
                value={department}
                onChange={e => setDepartment(e.target.value)}
                placeholder="e.g. Science Lab, Accounts Desk"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Detailed Query Explanation <span className="text-red-400">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe your query clearly with all relevant details..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
            />
          </div>

          {/* Attachments Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                File Attachments ({attachments.length}/5)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddMockAttachment('pdf')}
                  className="text-[11px] text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 px-2 py-0.5 rounded border border-blue-500/20 flex items-center gap-1"
                >
                  <FileText className="w-3 h-3" /> + Sample PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleAddMockAttachment('img')}
                  className="text-[11px] text-purple-400 hover:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/20 flex items-center gap-1"
                >
                  <UploadCloud className="w-3 h-3" /> + Sample Screenshot
                </button>
              </div>
            </div>

            {/* Custom file upload input */}
            <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-xl bg-slate-950/40 cursor-pointer group transition-colors">
              <input
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept="image/*,application/pdf,.doc,.docx"
              />
              <div className="flex items-center gap-2 text-xs text-slate-400 group-hover:text-slate-300">
                <Paperclip className="w-4 h-4 text-slate-500 group-hover:text-blue-400" />
                <span>Click to browse files (PDF, JPG, PNG, DOC up to 10MB)</span>
              </div>
            </label>

            {/* Render uploaded attachments */}
            {attachments.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {attachments.map(att => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs text-slate-200"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate">{att.name}</span>
                      <span className="text-[10px] text-slate-500">
                        ({(att.size / 1024).toFixed(0)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-slate-400 hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              {isLoading ? 'Submitting...' : 'Submit Query'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
