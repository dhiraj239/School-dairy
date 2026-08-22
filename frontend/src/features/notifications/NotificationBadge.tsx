import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { NotificationService } from '../../services/notificationService.js';
import { useAuth } from '../../store/authStore.js';

export default function NotificationBadge({ onClick }: { onClick: () => void }) {
  const [count, setCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    loadCount();
    const interval = setInterval(loadCount, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const loadCount = async () => {
    try {
      const c = await NotificationService.getUnreadCount();
      setCount(c);
    } catch (err) {
      console.warn('Failed to load notification count:', err);
    }
  };

  return (
    <button onClick={onClick} className="relative p-2 text-slate-400 hover:text-white transition-colors" title="Notifications">
      <Bell className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
