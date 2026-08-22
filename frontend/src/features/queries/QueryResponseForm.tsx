import React, { useState } from 'react';
import { RespondQueryDTO, QueryAttachment } from '../../../../backend/src/modules/queries/types.js';
import { Send, Paperclip, Sparkles, Trash2, FileText, CheckCircle2 } from 'lucide-react';

interface QueryResponseFormProps {
  isStaff: boolean;
  onSubmit: (dto: RespondQueryDTO) => Promise<void>;
  isLoading?: boolean;
}

export const QueryResponseForm: React.FC<QueryResponseFormProps> = ({ isStaff, onSubmit, isLoading = false }) => {
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState<QueryAttachment[]>([]);
  const [error, setError] = useState<string | null>(null);

  const staffTemplates = [
    'We are currently investigating your query and will update you shortly.',
    'This issue has been addressed and resolved as requested.',
    'Kindly provide additional details or supporting documents to help us assist you.',
    'The request has been forwarded to the relevant department lead for approval.',
  ];

  const userTemplates = [
    'Thank you for the update. The issue is now resolved.',
    'Could you please clarify if any further action is required from my end?',
    'I have attached the requested documents for verification.',
  ];

  const templates = isStaff ? staffTemplates : userTemplates;

  const handleApplyTemplate = (tmpl: string) => {
    setMessage(tmpl);
  };

  const handleAddSampleAttachment = () => {
    if (attachments.length >= 5) {
      setError('Maximum 5 attachments allowed');
      return;
    }
    const sample: QueryAttachment = {
      id: `att-resp-${Date.now()}`,
      name: `Resolution_Reference_${attachments.length + 1}.pdf`,
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      size: 215000,
      mimeType: 'application/pdf',
      uploadedAt: new Date().toISOString(),
    };
    setAttachments([...attachments, sample]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must not exceed 10MB');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setError(null);
    try {
      await onSubmit({
        message: message.trim(),
        attachments: attachments.length > 0 ? attachments : undefined,
      });
      setMessage('');
      setAttachments([]);
    } catch (err: any) {
      setError(err.message || 'Failed to post reply');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-slate-800 pt-3 space-y-2.5">
      {error && (
        <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
          {error}
        </div>
      )}

      {/* Quick Response Templates Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] text-slate-400 no-scrollbar">
        <span className="flex items-center gap-1 text-slate-500 shrink-0 font-medium">
          <Sparkles className="w-3 h-3 text-blue-400" /> Quick Replies:
        </span>
        {templates.map((tmpl, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleApplyTemplate(tmpl)}
            className="shrink-0 px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700/60 text-slate-300 transition-colors"
          >
            {tmpl.length > 35 ? `${tmpl.substring(0, 35)}...` : tmpl}
          </button>
        ))}
      </div>

      {/* Attachments preview */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {attachments.map(att => (
            <div
              key={att.id}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-200 border border-slate-700"
            >
              <FileText className="w-3 h-3 text-blue-400" />
              <span className="max-w-[120px] truncate">{att.name}</span>
              <button
                type="button"
                onClick={() => setAttachments(attachments.filter(a => a.id !== att.id))}
                className="text-slate-400 hover:text-red-400 ml-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input box with send button & attach button */}
      <div className="flex items-end gap-2 bg-slate-950/80 border border-slate-800 rounded-xl p-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
        <textarea
          rows={2}
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder={isStaff ? 'Write your official response or update here...' : 'Write your reply or clarification here...'}
          className="flex-1 bg-transparent border-0 text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none p-1"
        />

        <div className="flex items-center gap-1.5 shrink-0">
          <label className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors" title="Upload Attachment">
            <input
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept="image/*,application/pdf,.doc,.docx"
            />
            <Paperclip className="w-4 h-4" />
          </label>

          <button
            type="submit"
            disabled={!message.trim() || isLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg shadow-md shadow-blue-500/20 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </form>
  );
};
