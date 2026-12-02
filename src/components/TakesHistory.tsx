import React from 'react';
import {
  History,
  Play,
  Pause,
  Download,
  Trash2,
  Clock,
  Mic,
  ArrowUpRight,
} from 'lucide-react';
import { AudioTake } from '../types/tts';
import { downloadWav, formatTime } from '../utils/audioPlayer';

interface TakesHistoryProps {
  takes: AudioTake[];
  activeTakeId: string | null;
  onSelectTake: (take: AudioTake) => void;
  onClearHistory: () => void;
}

export const TakesHistory: React.FC<TakesHistoryProps> = ({
  takes,
  activeTakeId,
  onSelectTake,
  onClearHistory,
}) => {
  if (takes.length === 0) return null;

  return (
    <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white tracking-wide">
            Session Takes Archive ({takes.length})
          </h3>
        </div>
        <button
          onClick={onClearHistory}
          className="text-[11px] text-slate-500 hover:text-rose-400 flex items-center space-x-1 transition cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear Archive</span>
        </button>
      </div>

      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {takes.map((take) => {
          const isActive = take.id === activeTakeId;
          const isArabic = /[\u0600-\u06FF]/.test(take.text);

          return (
            <div
              key={take.id}
              onClick={() => onSelectTake(take)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between space-x-3 ${
                isActive
                  ? 'bg-amber-500/10 border-amber-500/50 shadow-sm shadow-amber-500/10'
                  : 'bg-slate-950/70 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-400 font-mono'
                  }`}
                >
                  <span className="text-xs">#{take.takeNumber}</span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center space-x-2 mb-0.5">
                    <span className="text-xs font-bold text-slate-200">
                      {take.voiceName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {take.model}
                    </span>
                  </div>
                  <p
                    dir={isArabic ? 'rtl' : 'ltr'}
                    className={`text-xs text-slate-400 truncate max-w-xs sm:max-w-md ${
                      isArabic ? 'font-serif' : 'font-sans'
                    }`}
                  >
                    "{take.text}"
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const name = `Evertrust_Take_${String(take.takeNumber).padStart(2, '0')}_${take.voiceName}.wav`;
                    downloadWav(take.audioBase64, name);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition cursor-pointer"
                  title="Download Take WAV"
                >
                  <Download className="w-4 h-4" />
                </button>

                <div
                  className={`px-2 py-1 rounded text-[11px] font-mono font-medium ${
                    isActive
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {isActive ? 'Loaded' : 'Switch'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
