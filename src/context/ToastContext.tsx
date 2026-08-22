import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  X 
} from 'lucide-react';
import { useTheme } from './ThemeContext.js';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextType {
  showToast: (type: ToastType, title: string, message?: string, duration?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const { modeConfig, accentConfig } = useTheme();

  const showToast = useCallback((type: ToastType, title: string, message?: string, duration = 5000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message, duration }]);

    if (duration !== Infinity) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: modeConfig.isDark ? 'bg-emerald-950/90 border-emerald-500/50' : 'bg-emerald-50 border-emerald-200',
          text: 'text-emerald-500',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
          progress: 'bg-emerald-500'
        };
      case 'error':
        return {
          bg: modeConfig.isDark ? 'bg-rose-950/90 border-rose-500/50' : 'bg-rose-50 border-rose-200',
          text: 'text-rose-500',
          icon: <AlertCircle className="w-5 h-5 text-rose-500" />,
          progress: 'bg-rose-500'
        };
      case 'warning':
        return {
          bg: modeConfig.isDark ? 'bg-amber-950/90 border-amber-500/50' : 'bg-amber-50 border-amber-200',
          text: 'text-amber-500',
          icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
          progress: 'bg-amber-500'
        };
      default:
        return {
          bg: modeConfig.isDark ? 'bg-indigo-950/90 border-indigo-500/50' : 'bg-indigo-50 border-indigo-200',
          text: accentConfig.textPrimaryClass,
          icon: <Info className={`w-5 h-5 ${accentConfig.textPrimaryClass}`} />,
          progress: 'bg-indigo-500'
        };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const styles = getToastStyles(toast.type);
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.9, transition: { duration: 0.15 } }}
                className={`pointer-events-auto relative overflow-hidden p-4 rounded-2xl border shadow-2xl backdrop-blur-xl ${styles.bg}`}
              >
                <div className="flex gap-3">
                  <div className="shrink-0">{styles.icon}</div>
                  <div className="min-w-0 flex-1">
                    <h4 className={`text-sm font-bold leading-none ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>
                      {toast.title}
                    </h4>
                    {toast.message && (
                      <p className={`mt-1.5 text-xs leading-relaxed ${modeConfig.textMuted}`}>
                        {toast.message}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removeToast(toast.id)}
                    className="shrink-0 p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <X className={`w-4 h-4 ${modeConfig.isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                  </button>
                </div>
                
                {toast.duration !== Infinity && (
                  <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                    className={`absolute bottom-0 left-0 h-1 opacity-40 ${styles.progress}`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
