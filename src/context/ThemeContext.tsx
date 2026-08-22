import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeAccent = 'indigo' | 'emerald' | 'blue' | 'purple' | 'rose' | 'amber' | 'cyan';
export type ThemeMode = 'dark' | 'charcoal' | 'light' | 'warm-light';

export interface AccentConfig {
  id: ThemeAccent;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  ringColor: string;
  gradientClass: string;
  btnPrimaryClass: string;
  textPrimaryClass: string;
  bgSubtleClass: string;
  borderSubtleClass: string;
  badgeClass: string;
  activeNavClass: string;
  tag: string;
}

export interface ModeConfig {
  id: ThemeMode;
  name: string;
  description: string;
  bgApp: string;
  bgSurface: string;
  bgHeader: string;
  bgSidebar: string;
  textMain: string;
  textMuted: string;
  borderColor: string;
  borderSubtle: string;
  isDark: boolean;
}

export const ACCENT_PALETTES: Record<ThemeAccent, AccentConfig> = {
  indigo: {
    id: 'indigo',
    name: 'Royal Indigo',
    primaryColor: '#6366f1',
    secondaryColor: '#3b82f6',
    ringColor: 'ring-indigo-500',
    gradientClass: 'from-indigo-600 to-blue-500',
    btnPrimaryClass: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30',
    textPrimaryClass: 'text-indigo-400',
    bgSubtleClass: 'bg-indigo-500/10',
    borderSubtleClass: 'border-indigo-500/30',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    activeNavClass: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20',
    tag: 'Executive Tech',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Campus',
    primaryColor: '#10b981',
    secondaryColor: '#0d9488',
    ringColor: 'ring-emerald-500',
    gradientClass: 'from-emerald-600 to-teal-500',
    btnPrimaryClass: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30',
    textPrimaryClass: 'text-emerald-400',
    bgSubtleClass: 'bg-emerald-500/10',
    borderSubtleClass: 'border-emerald-500/30',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    activeNavClass: 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20',
    tag: 'Academic & Nature',
  },
  blue: {
    id: 'blue',
    name: 'Ocean Sapphire',
    primaryColor: '#2563eb',
    secondaryColor: '#0284c7',
    ringColor: 'ring-blue-500',
    gradientClass: 'from-blue-600 to-cyan-500',
    btnPrimaryClass: 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30',
    textPrimaryClass: 'text-blue-400',
    bgSubtleClass: 'bg-blue-500/10',
    borderSubtleClass: 'border-blue-500/30',
    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    activeNavClass: 'bg-blue-600 text-white shadow-md shadow-blue-600/20',
    tag: 'Institutional Trust',
  },
  purple: {
    id: 'purple',
    name: 'Royal Amethyst',
    primaryColor: '#8b5cf6',
    secondaryColor: '#d946ef',
    ringColor: 'ring-purple-500',
    gradientClass: 'from-purple-600 to-pink-500',
    btnPrimaryClass: 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/30',
    textPrimaryClass: 'text-purple-400',
    bgSubtleClass: 'bg-purple-500/10',
    borderSubtleClass: 'border-purple-500/30',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    activeNavClass: 'bg-purple-600 text-white shadow-md shadow-purple-600/20',
    tag: 'Prestigious Violet',
  },
  rose: {
    id: 'rose',
    name: 'Crimson Ruby',
    primaryColor: '#f43f5e',
    secondaryColor: '#e11d48',
    ringColor: 'ring-rose-500',
    gradientClass: 'from-rose-600 to-red-500',
    btnPrimaryClass: 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30',
    textPrimaryClass: 'text-rose-400',
    bgSubtleClass: 'bg-rose-500/10',
    borderSubtleClass: 'border-rose-500/30',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    activeNavClass: 'bg-rose-600 text-white shadow-md shadow-rose-600/20',
    tag: 'Heraldic Crimson',
  },
  amber: {
    id: 'amber',
    name: 'Sunset Amber',
    primaryColor: '#f59e0b',
    secondaryColor: '#ea580c',
    ringColor: 'ring-amber-500',
    gradientClass: 'from-amber-500 to-orange-500',
    btnPrimaryClass: 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30',
    textPrimaryClass: 'text-amber-400',
    bgSubtleClass: 'bg-amber-500/10',
    borderSubtleClass: 'border-amber-500/30',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    activeNavClass: 'bg-amber-600 text-white shadow-md shadow-amber-600/20',
    tag: 'Warm Gold',
  },
  cyan: {
    id: 'cyan',
    name: 'Cyber Cyan',
    primaryColor: '#06b6d4',
    secondaryColor: '#3b82f6',
    ringColor: 'ring-cyan-500',
    gradientClass: 'from-cyan-500 to-blue-600',
    btnPrimaryClass: 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/30',
    textPrimaryClass: 'text-cyan-400',
    bgSubtleClass: 'bg-cyan-500/10',
    borderSubtleClass: 'border-cyan-500/30',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    activeNavClass: 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20',
    tag: 'Modern Slate',
  },
};

export const THEME_MODES: Record<ThemeMode, ModeConfig> = {
  dark: {
    id: 'dark',
    name: 'Midnight Slate',
    description: 'Deep obsidian and slate with glowing accent borders',
    bgApp: 'bg-slate-950',
    bgSurface: 'bg-slate-900',
    bgHeader: 'bg-slate-900/90',
    bgSidebar: 'bg-slate-900/95',
    textMain: 'text-slate-100',
    textMuted: 'text-slate-400',
    borderColor: 'border-slate-800',
    borderSubtle: 'border-slate-800/80',
    isDark: true,
  },
  charcoal: {
    id: 'charcoal',
    name: 'Onyx Charcoal',
    description: 'Ultra-dark neutral zinc for maximum contrast',
    bgApp: 'bg-zinc-950',
    bgSurface: 'bg-zinc-900',
    bgHeader: 'bg-zinc-900/90',
    bgSidebar: 'bg-zinc-900/95',
    textMain: 'text-zinc-100',
    textMuted: 'text-zinc-400',
    borderColor: 'border-zinc-800',
    borderSubtle: 'border-zinc-800/80',
    isDark: true,
  },
  light: {
    id: 'light',
    name: 'Executive Daylight',
    description: 'Crisp, clean high-contrast daylight theme',
    bgApp: 'bg-slate-100',
    bgSurface: 'bg-white',
    bgHeader: 'bg-white/95',
    bgSidebar: 'bg-white',
    textMain: 'text-slate-900',
    textMuted: 'text-slate-500',
    borderColor: 'border-slate-200',
    borderSubtle: 'border-slate-200/90',
    isDark: false,
  },
  'warm-light': {
    id: 'warm-light',
    name: 'Warm Parchment',
    description: 'Soothing warm stone tones for extended reading',
    bgApp: 'bg-stone-100',
    bgSurface: 'bg-stone-50',
    bgHeader: 'bg-stone-50/95',
    bgSidebar: 'bg-stone-50',
    textMain: 'text-stone-900',
    textMuted: 'text-stone-500',
    borderColor: 'border-stone-200',
    borderSubtle: 'border-stone-200/90',
    isDark: false,
  },
};

interface ThemeContextType {
  accent: ThemeAccent;
  mode: ThemeMode;
  accentConfig: AccentConfig;
  modeConfig: ModeConfig;
  setAccent: (accent: ThemeAccent) => void;
  setMode: (mode: ThemeMode) => void;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [accent, setAccentState] = useState<ThemeAccent>(() => {
    const saved = localStorage.getItem('school_diary_accent');
    return (saved && saved in ACCENT_PALETTES) ? (saved as ThemeAccent) : 'indigo';
  });

  const [mode, setModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('school_diary_mode');
    return (saved && saved in THEME_MODES) ? (saved as ThemeMode) : 'dark';
  });

  const setAccent = (newAccent: ThemeAccent) => {
    setAccentState(newAccent);
    localStorage.setItem('school_diary_accent', newAccent);
  };

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem('school_diary_mode', newMode);
  };

  const toggleDarkMode = () => {
    setMode(modeConfig.isDark ? 'light' : 'dark');
  };

  const accentConfig = ACCENT_PALETTES[accent];
  const modeConfig = THEME_MODES[mode];

  // Update HTML classes & CSS Variables on change
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', accent);
    root.setAttribute('data-theme', mode);

    if (modeConfig.isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }

    // Set dynamic CSS properties
    root.style.setProperty('--color-primary', accentConfig.primaryColor);
    root.style.setProperty('--color-primary-secondary', accentConfig.secondaryColor);
  }, [accent, mode, accentConfig, modeConfig]);

  return (
    <ThemeContext.Provider
      value={{
        accent,
        mode,
        accentConfig,
        modeConfig,
        setAccent,
        setMode,
        toggleDarkMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
