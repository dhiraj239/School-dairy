import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Check, ExternalLink, Sparkles, CheckCheck, Clock } from 'lucide-react';
import { NotificationService } from '../../../frontend/src/services/notificationService.js';
import { Notification } from '../../../backend/src/modules/notifications/types.js';
import { useTheme } from '../../context/ThemeContext.js';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToNotifications: () => void;
  personaId: string;
  personaRole: string;
}

export default function NotificationDropdown({
  isOpen,
  onClose,
  onNavigateToNotifications,
  personaId,
  personaRole,
}: NotificationDropdownProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const { accentConfig, modeConfig } = useTheme();

  useEffect(() => {
    if (isOpen) {
      loadRecentNotifications();
    }
  }, [isOpen, personaId]);

  const loadRecentNotifications = async () => {
    setLoading(true);
    try {
      const data = await NotificationService.getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.warn('Could not fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await NotificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.warn(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.warn(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          className={`absolute right-0 top-12 w-80 sm:w-96 border rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          {/* Header */}
          <div
            className={`p-4 border-b flex items-center justify-between ${
              modeConfig.isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass} border ${accentConfig.borderSubtleClass}`}>
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold">Notifications Center</h3>
                <p className={`text-[10px] ${modeConfig.textMuted}`}>
                  {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
                </p>
              </div>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className={`text-[11px] font-semibold flex items-center gap-1 transition ${accentConfig.textPrimaryClass}`}
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark read</span>
              </button>
            )}
          </div>

          {/* Body List */}
          <div className="max-h-80 overflow-y-auto p-2 space-y-1.5">
            {loading ? (
              <div className={`py-8 text-center text-xs ${modeConfig.textMuted}`}>Loading alerts...</div>
            ) : notifications.length === 0 ? (
              <div className={`py-8 text-center text-xs ${modeConfig.textMuted}`}>No new notifications.</div>
            ) : (
              notifications.slice(0, 5).map((n) => (
                <motion.div
                  key={n.id}
                  whileHover={{ x: 4 }}
                  onClick={() => {
                    onNavigateToNotifications();
                    onClose();
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-2.5 ${
                    n.isRead
                      ? modeConfig.isDark
                        ? 'bg-slate-950/30 border-slate-800/60 text-slate-400 hover:bg-slate-800/40'
                        : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
                      : `${accentConfig.bgSubtleClass} border ${accentConfig.borderSubtleClass}`
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold truncate">{n.title}</span>
                      {!n.isRead && (
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: accentConfig.primaryColor }}
                        />
                      )}
                    </div>
                    <p className={`text-[11px] ${modeConfig.textMuted} line-clamp-2 leading-relaxed`}>{n.message}</p>
                    <div className={`flex items-center gap-1.5 text-[10px] ${modeConfig.textMuted} pt-0.5`}>
                      <Clock className="w-3 h-3" />
                      <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {!n.isRead && (
                    <button
                      onClick={(e) => handleMarkAsRead(n.id, e)}
                      title="Mark as read"
                      className={`p-1 rounded transition shrink-0 ${
                        modeConfig.isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  )}
                </motion.div>
              ))
            )}
          </div>

          {/* Footer */}
          <div
            className={`p-3 border-t text-center ${
              modeConfig.isDark ? 'border-slate-800 bg-slate-950/80' : 'border-slate-200 bg-slate-50'
            }`}
          >
            <button
              onClick={() => {
                onNavigateToNotifications();
                onClose();
              }}
              className={`w-full py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${accentConfig.textPrimaryClass}`}
            >
              <span>View All Stage 13 Notifications</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
