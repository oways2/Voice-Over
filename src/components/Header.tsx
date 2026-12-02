import React from 'react';
import { Radio, Sparkles, RefreshCw, Volume2, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onResetToDefault: () => void;
  isGenerating: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onResetToDefault, isGenerating }) => {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center space-x-3.5">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-blue-700 shadow-lg shadow-amber-500/10 border border-amber-400/30">
            <ShieldCheck className="w-6 h-6 text-slate-950 stroke-[2.2]" />
            <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold tracking-tight text-white uppercase font-sans">
                Evertrust
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Audio Labs
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium tracking-wide">
              Corporate Logistics &amp; Supply Chain Voiceover Studio
            </p>
          </div>
        </div>

        {/* Engine status indicator & reset */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-emerald-400 font-medium">gemini-3.8-flash-tts</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">24kHz WAV Master</span>
          </div>

          <button
            onClick={onResetToDefault}
            disabled={isGenerating}
            title="Reload user's initial script and voice prompt"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Load Default Prompt</span>
          </button>
        </div>
      </div>
    </header>
  );
};
