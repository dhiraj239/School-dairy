import React from 'react';
import {
  Palette,
  Sun,
  Moon,
  Check,
  RotateCcw,
  X,
  Sparkles,
  Layers,
  Eye,
  Sliders,
} from 'lucide-react';
import { useTheme, ACCENT_PALETTES, THEME_MODES, ThemeAccent, ThemeMode } from '../../context/ThemeContext.js';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ThemeSelectorModal({ isOpen, onClose }: ThemeSelectorModalProps) {
  const { accent, mode, accentConfig, modeConfig, setAccent, setMode } = useTheme();

  if (!isOpen) return null;

  const accents = Object.values(ACCENT_PALETTES);
  const modes = Object.values(THEME_MODES);

  const handleReset = () => {
    setAccent('indigo');
    setMode('dark');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className={`w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
          modeConfig.isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            modeConfig.isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-gradient-to-tr ${accentConfig.gradientClass} text-white shadow-md`}>
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Appearance & Color Palette</h2>
              <p className={`text-xs ${modeConfig.textMuted}`}>Customize brand accent, tones, and visual mode</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              title="Reset to default theme"
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                modeConfig.isDark
                  ? 'border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              onClick={onClose}
              className={`p-2 rounded-xl text-slate-400 hover:text-slate-200 transition ${
                modeConfig.isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Accent Color Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Select Accent Color Palette</span>
              </label>
              <span className="text-xs font-mono font-semibold opacity-75">
                {accentConfig.name} ({accentConfig.tag})
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {accents.map((item) => {
                const isSelected = accent === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setAccent(item.id)}
                    className={`p-3 rounded-2xl border text-left transition relative flex flex-col justify-between gap-2.5 group ${
                      isSelected
                        ? `${modeConfig.isDark ? 'bg-slate-800/90' : 'bg-slate-100'} border-slate-600 ring-2 ring-offset-1 ${item.ringColor}`
                        : `${modeConfig.isDark ? 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/50' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded-full shadow-inner ring-2 ring-slate-900/20"
                          style={{ backgroundColor: item.primaryColor }}
                        />
                        <div
                          className="w-3.5 h-3.5 rounded-full shadow-inner -ml-2 ring-1 ring-slate-900/40"
                          style={{ backgroundColor: item.secondaryColor }}
                        />
                      </div>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-bold leading-tight">{item.name}</div>
                      <div className={`text-[10px] ${modeConfig.textMuted} mt-0.5 truncate`}>{item.tag}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Base Theme Mode Section */}
          <div className="space-y-3 pt-2 border-t border-slate-800/50">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>Base Environment & Tone</span>
              </label>
              <span className="text-xs font-mono font-semibold opacity-75">{modeConfig.name}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {modes.map((item) => {
                const isSelected = mode === item.id;
                const isItemDark = item.isDark;
                return (
                  <button
                    key={item.id}
                    onClick={() => setMode(item.id)}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-start justify-between gap-3 ${
                      isSelected
                        ? `${modeConfig.isDark ? 'bg-slate-800/90' : 'bg-slate-100'} border-slate-600 ring-2 ring-offset-1 ${accentConfig.ringColor}`
                        : `${modeConfig.isDark ? 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/50' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`p-2 rounded-xl border mt-0.5 shrink-0 ${
                          isItemDark
                            ? 'bg-slate-900 border-slate-700 text-indigo-400'
                            : 'bg-white border-slate-300 text-amber-500'
                        }`}
                      >
                        {isItemDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-snug">{item.name}</div>
                        <p className={`text-[11px] ${modeConfig.textMuted} mt-0.5 leading-relaxed`}>
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-1">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real-Time Live Preview Widget */}
          <div className="space-y-2 pt-2 border-t border-slate-800/50">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Live Visual Component Preview</span>
            </div>

            <div
              className={`p-4 rounded-2xl border transition-all ${
                modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${accentConfig.gradientClass} text-white shadow-md`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Oakridge ERP UI Theme</div>
                    <div className={`text-[11px] ${modeConfig.textMuted}`}>
                      Accent: <span className="font-semibold">{accentConfig.name}</span> · Mode:{' '}
                      <span className="font-semibold">{modeConfig.name}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${accentConfig.badgeClass}`}>
                    Active Badge
                  </span>
                  <button className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow-md transition ${accentConfig.btnPrimaryClass}`}>
                    Sample Button
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`p-4 border-t flex items-center justify-between ${
            modeConfig.isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className={`text-xs ${modeConfig.textMuted}`}>
            Saved automatically to browser preferences.
          </div>
          <button
            onClick={onClose}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition shadow-md ${accentConfig.btnPrimaryClass}`}
          >
            Apply & Done
          </button>
        </div>
      </div>
    </div>
  );
}
