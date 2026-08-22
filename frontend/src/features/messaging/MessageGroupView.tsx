import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../store/authStore.js';
import { MessagingService } from '../../services/messagingService.js';
import { MessageGroup, GroupMember, Message, FileAttachment } from '../../../../backend/src/modules/messaging/types.js';
import { Send, Paperclip, Users, Info, UserPlus, X, File as FileIcon } from 'lucide-react';

export default function MessageGroupView({ groupId }: { groupId: string }) {
  const { user } = useAuth();
  const [group, setGroup] = useState<MessageGroup | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberId, setNewMemberId] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadGroupData();
    const interval = setInterval(loadMessages, 5000); // Basic polling for real-time prep
    return () => clearInterval(interval);
  }, [groupId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadGroupData = async () => {
    setLoading(true);
    try {
      const details = await MessagingService.getGroupDetails(groupId);
      setGroup(details.group);
      setMembers(details.members);
      await loadMessages();
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      const msgs = await MessagingService.getMessages(groupId);
      setMessages(msgs);
    } catch (err) {
      console.warn(err);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles([...selectedFiles, ...Array.from(e.target.files)]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && selectedFiles.length === 0) return;
    
    setUploading(true);
    try {
      const uploadedAttachments: FileAttachment[] = [];
      
      for (const file of selectedFiles) {
        const token = localStorage.getItem('sd_access_token') || '';
        const response = await fetch('/api/v1/files/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            originalName: file.name,
            mimeType: file.type || 'application/octet-stream',
            size: file.size,
            url: `https://mock-storage.example.com/${encodeURIComponent(file.name)}`
          })
        });
        
        if (!response.ok) throw new Error('File upload failed');
        const { data } = await response.json();
        
        uploadedAttachments.push({
          id: data.id,
          fileName: data.originalName,
          fileUrl: data.url,
          fileSize: data.size,
          mimeType: data.mimeType
        });
      }

      const newMsg = await MessagingService.sendMessage(groupId, { 
        content: inputText,
        attachments: uploadedAttachments
      });
      setMessages([...messages, newMsg]);
      setInputText('');
      setSelectedFiles([]);
    } catch (err) {
      alert('Failed to send message.');
      console.warn(err);
    } finally {
      setUploading(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberId.trim()) return;
    try {
      const newMember = await MessagingService.addMember(groupId, newMemberId);
      setMembers([...members, newMember]);
      setNewMemberId('');
      setShowAddMember(false);
    } catch (err) {
      alert('Failed to add member. Check permissions or user ID.');
      console.warn(err);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    try {
      await MessagingService.removeMember(groupId, memberId);
      setMembers(members.filter(m => m.userId !== memberId));
    } catch (err) {
      alert('Failed to remove member.');
      console.warn(err);
    }
  };

  if (loading) return <div className="flex-1 flex items-center justify-center text-slate-400">Loading chat...</div>;
  if (!group) return <div className="flex-1 flex items-center justify-center text-red-400">Group not found.</div>;

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-16 border-b border-slate-700 bg-slate-800 flex items-center justify-between px-6">
          <div>
            <h3 className="font-bold text-white text-lg">{group.name}</h3>
            <p className="text-xs text-slate-400">{members.length} members • {group.type}</p>
          </div>
          <button 
            onClick={() => setShowMembers(!showMembers)}
            className={`p-2 rounded-lg transition-colors ${showMembers ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:bg-slate-700'}`}
          >
            <Users className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-900">
          {messages.length === 0 ? (
            <div className="text-center text-slate-500 my-10 text-sm">No messages yet. Start the conversation!</div>
          ) : (
            messages.map(msg => {
              const isMine = msg.senderId === user?.id;
              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMine ? 'bg-indigo-600 text-white' : 'bg-slate-800 border border-slate-700 text-slate-100'}`}>
                    {!isMine && <div className="text-xs text-slate-400 mb-1 font-medium">{msg.senderId}</div>}
                    {msg.content && <div className="text-sm">{msg.content}</div>}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {msg.attachments.map(att => (
                          <a 
                            key={att.id} 
                            href={att.fileUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className={`flex items-center gap-2 p-2 rounded-lg text-xs ${isMine ? 'bg-indigo-700/50 hover:bg-indigo-700' : 'bg-slate-700/50 hover:bg-slate-700'} transition-colors`}
                          >
                            <FileIcon className="w-4 h-4 shrink-0" />
                            <span className="truncate max-w-[150px]">{att.fileName}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {isMine && (
                      <span className="text-indigo-400 ml-1">✓✓</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-slate-800 border-t border-slate-700">
          {selectedFiles.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center gap-2 bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs">
                  <FileIcon className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[150px]">{file.name}</span>
                  <button type="button" onClick={() => handleRemoveFile(index)} className="text-slate-400 hover:text-red-400 ml-1">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={handleSendMessage} className="flex items-center gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              className="hidden" 
              multiple 
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-400 hover:text-slate-200 transition-colors"
              disabled={uploading}
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message..."
              disabled={uploading}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
            />
            <button 
              type="submit" 
              disabled={(!inputText.trim() && selectedFiles.length === 0) || uploading}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-full transition-colors flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Members Sidebar (Slide-out or inline) */}
      {showMembers && (
        <div className="w-64 border-l border-slate-700 bg-slate-800 flex flex-col">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <h4 className="font-semibold text-white">Members</h4>
            <button onClick={() => setShowAddMember(!showAddMember)} className="text-indigo-400 hover:text-indigo-300">
              <UserPlus className="w-4 h-4" />
            </button>
          </div>
          
          {showAddMember && (
            <form onSubmit={handleAddMember} className="p-3 border-b border-slate-700 bg-slate-750 space-y-2">
              <input
                type="text"
                placeholder="User ID (e.g. usr-student-1)"
                value={newMemberId}
                onChange={(e) => setNewMemberId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                autoFocus
              />
              <div className="flex gap-2">
                <button type="submit" disabled={!newMemberId.trim()} className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-[10px] font-semibold py-1 rounded-md transition-colors">Add</button>
                <button type="button" onClick={() => setShowAddMember(false)} className="flex-1 bg-slate-600 hover:bg-slate-500 text-white text-[10px] font-semibold py-1 rounded-md transition-colors">Cancel</button>
              </div>
            </form>
          )}

          <div className="flex-1 overflow-y-auto p-2">
            {members.map(m => (
              <div key={m.id} className="px-3 py-2 flex items-center justify-between hover:bg-slate-700/50 rounded-lg transition-colors group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold shrink-0">
                    {m.userId.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-200 truncate">{m.userId}</div>
                    <div className="text-[10px] text-slate-500">{m.role}</div>
                  </div>
                </div>
                {m.userId !== user?.id && (
                  <button 
                    onClick={() => handleRemoveMember(m.userId)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 text-[10px] font-medium transition-opacity"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
