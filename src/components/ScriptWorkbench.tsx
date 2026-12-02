import React, { useRef, useState, useMemo } from 'react';
import {
  Mic2,
  Sparkles,
  Type,
  Clock,
  SlidersHorizontal,
  Bookmark,
  Check,
  Info,
  Search,
  MapPin,
  Users,
} from 'lucide-react';
import { ScriptPreset } from '../types/tts';
import { VOICES_LIST, SCRIPT_PRESETS, STYLE_CHIPS } from '../data/presets';

type VoiceFilterTab = 'all' | 'sd-male' | 'sd-female' | 'global';

interface ScriptWorkbenchProps {
  script: string;
  setScript: (script: string) => void;
  stylePrompt: string;
  setStylePrompt: (prompt: string) => void;
  selectedVoice: string;
  setSelectedVoice: (voice: string) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  onApplyPreset: (preset: ScriptPreset) => void;
}

export const ScriptWorkbench: React.FC<ScriptWorkbenchProps> = ({
  script,
  setScript,
  stylePrompt,
  setStylePrompt,
  selectedVoice,
  setSelectedVoice,
  selectedModel,
  isGenerating,
  onGenerate,
  onApplyPreset,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [voiceTab, setVoiceTab] = useState<VoiceFilterTab>('sd-male');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Detect Arabic script
  const isArabic = /[\u0600-\u06FF]/.test(script);

  const activeVoiceObj = useMemo(
    () => VOICES_LIST.find((v) => v.id === selectedVoice) || VOICES_LIST[0],
    [selectedVoice]
  );

  const filteredVoices = useMemo(() => {
    return VOICES_LIST.filter((v) => {
      if (voiceTab === 'sd-male' && !(v.dialect === 'Sudanese' && v.gender === 'Masculine')) {
        return false;
      }
      if (voiceTab === 'sd-female' && !(v.dialect === 'Sudanese' && v.gender === 'Feminine')) {
        return false;
      }
      if (voiceTab === 'global' && v.dialect !== 'Global') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          v.name.toLowerCase().includes(q) ||
          (v.nameEn && v.nameEn.toLowerCase().includes(q)) ||
          (v.region && v.region.toLowerCase().includes(q)) ||
          v.timbre.toLowerCase().includes(q) ||
          v.recommendedFor.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [voiceTab, searchQuery]);

  // Insert token into script at cursor position
  const insertToken = (token: string) => {
    if (!textareaRef.current) {
      setScript(script + ' ' + token);
      return;
    }
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const updated = script.substring(0, start) + token + script.substring(end);
    setScript(updated);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + token.length, start + token.length);
      }
    }, 10);
  };

  // Word count & estimated read time
  const words = script.trim().length > 0 ? script.trim().split(/\s+/).length : 0;
  const estimatedSeconds = Math.max(1.5, Math.round((words / 2.2) * 10) / 10);

  return (
    <div className="space-y-6">
      {/* Presets Bar */}
      <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Bookmark className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Corporate &amp; Sudanese Presets
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">1-Click Load</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SCRIPT_PRESETS.map((preset) => {
            const isCurrent = script === preset.text;
            const isArTitle = /[\u0600-\u06FF]/.test(preset.title);
            return (
              <button
                key={preset.id}
                onClick={() => {
                  onApplyPreset(preset);
                  if (preset.category === 'Sudanese') {
                    const targetVoice = VOICES_LIST.find((v) => v.id === preset.voiceId);
                    if (targetVoice?.gender === 'Feminine') setVoiceTab('sd-female');
                    else setVoiceTab('sd-male');
                  } else {
                    setVoiceTab('global');
                  }
                }}
                className={`group flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer border ${
                  isCurrent
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10'
                    : 'bg-slate-950/60 text-slate-300 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                <span className={isArTitle ? 'font-sans' : ''}>{preset.title}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 font-semibold'
                      : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Voice Casting Deck */}
      <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Mic2 className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Voice Casting &amp; Sudanese Dialect Studio
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              25 Voices
            </span>
          </div>
          <span className="text-xs text-amber-400 font-mono font-medium">
            Active: {activeVoiceObj.name}{activeVoiceObj.region ? ` (${activeVoiceObj.region})` : ''}
          </span>
        </div>

        {/* Category Filter Tabs + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setVoiceTab('sd-male')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                voiceTab === 'sd-male'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              سوداني - رجال (10)
            </button>
            <button
              type="button"
              onClick={() => setVoiceTab('sd-female')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                voiceTab === 'sd-female'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              سوداني - ستات (10)
            </button>
            <button
              type="button"
              onClick={() => setVoiceTab('global')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                voiceTab === 'global'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              عالمي / رسمي (5)
            </button>
            <button
              type="button"
              onClick={() => setVoiceTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                voiceTab === 'all'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              الكل (25)
            </button>
          </div>

          <div className="relative sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم أو المدينة..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>

        {/* Scrollable Voice Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
          {filteredVoices.map((v) => {
            const isSelected = selectedVoice === v.id;
            const isSudanese = v.dialect === 'Sudanese';
            return (
              <div
                key={v.id}
                onClick={() => setSelectedVoice(v.id)}
                className={`relative p-3.5 rounded-xl border transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'bg-gradient-to-br from-amber-500/15 via-slate-900 to-blue-900/20 border-amber-500/50 shadow-md shadow-amber-500/10 ring-1 ring-amber-500/30'
                    : 'bg-slate-950/70 border-slate-800/90 hover:bg-slate-800/40 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5 gap-2">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="text-sm font-bold text-white tracking-wide">
                      {v.name}
                    </span>
                    {v.region && (
                      <span className="inline-flex items-center space-x-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        <MapPin className="w-2.5 h-2.5" />
                        <span>{v.region}</span>
                      </span>
                    )}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {isSudanese ? (v.gender === 'Masculine' ? 'رجالي' : 'نسائي') : v.gender}
                    </span>
                  </div>

                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </div>

                <p className="text-xs font-medium text-amber-300/90 mb-1" dir={isSudanese ? 'rtl' : 'ltr'}>
                  {v.timbre}
                </p>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed" dir={isSudanese ? 'rtl' : 'ltr'}>
                  {v.recommendedFor}
                </p>

                <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
                  {isSudanese ? (
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>متقن للهجة السودانية</span>
                    </span>
                  ) : v.id === 'Fenrir' ? (
                    <span className="text-amber-400 font-semibold uppercase tracking-wider flex items-center space-x-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Evertrust Logistics Choice</span>
                    </span>
                  ) : (
                    <span className="text-slate-500">Global Studio</span>
                  )}
                  <span className="text-slate-600">Core: {v.baseVoice}</span>
                </div>
              </div>
            );
          })}

          {filteredVoices.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-slate-400">
              لا توجد أصوات مطابقة للبحث. جرب مسح كلمة البحث أو تغيير التصنيف.
            </div>
          )}
        </div>

        {/* Active Sudanese Dialect Badge */}
        {activeVoiceObj.dialect === 'Sudanese' && (
          <div
            dir="rtl"
            className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center space-x-2 space-x-reverse text-emerald-200">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                تم تفعيل توجيه <strong>اللهجة السودانية ({activeVoiceObj.region})</strong> تلقائياً لصوت{' '}
                <strong className="text-amber-300">{activeVoiceObj.name}</strong> مع الحفاظ على تعليماتك في الأسفل.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Voice Persona / Style Prompt (The user's key input) */}
      <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <label htmlFor="style-prompt" className="text-sm font-semibold text-white tracking-wide">
              Voice Persona Prompt (Gemini Speech Metadata)
            </label>
          </div>
          <span className="text-xs text-slate-400 font-mono">Style Direction</span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Instructs Gemini 3.8 Flash TTS on the exact vocal tone, resonance, pacing, and corporate demeanor:
        </p>

        <textarea
          id="style-prompt"
          rows={3}
          value={stylePrompt}
          onChange={(e) => setStylePrompt(e.target.value)}
          placeholder="Describe tone, pacing, authority, and acoustic characteristics..."
          className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition font-sans leading-relaxed resize-y"
        />

        {/* Style chips */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Inject Tone Modifier:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {STYLE_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (stylePrompt.includes(chip.label)) return;
                  setStylePrompt(
                    stylePrompt.trim() ? `${stylePrompt.trim()} ${chip.prompt}` : chip.prompt
                  );
                }}
                className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-amber-300 hover:border-slate-700 transition cursor-pointer"
              >
                + {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Script Console */}
      <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Type className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Voiceover Script Console
            </h3>
          </div>
          <div className="flex items-center space-x-3 text-xs text-slate-400 font-mono">
            <span>{words} words</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>~{estimatedSeconds}s</span>
            </span>
          </div>
        </div>

        {/* Studio Pause & Burst Inserters */}
        <div className="flex flex-wrap items-center gap-2 p-2.5 bg-slate-950/80 rounded-xl border border-slate-800/80">
          <span className="text-[11px] font-medium text-slate-400 mr-1 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Inflections:</span>
          </span>
          <button
            type="button"
            onClick={() => insertToken('... ')}
            title="Adds a steady natural breathing pause"
            className="px-2 py-1 text-xs font-mono font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 transition cursor-pointer"
          >
            + ... (Short Pause)
          </button>
          <button
            type="button"
            onClick={() => insertToken('... ... ')}
            title="Adds a dramatic, deliberate corporate pause"
            className="px-2 py-1 text-xs font-mono font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 transition cursor-pointer"
          >
            + ... ... (Long Pause)
          </button>
          <button
            type="button"
            onClick={() => insertToken('<breath> ')}
            title="Gemini 3.8 Flash TTS natural breath intake"
            className="px-2 py-1 text-xs font-mono font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 transition cursor-pointer"
          >
            + &lt;breath&gt;
          </button>
          <button
            type="button"
            onClick={() => insertToken('|mhm| ')}
            title="Backchanneling nod"
            className="px-2 py-1 text-xs font-mono font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 transition cursor-pointer"
          >
            + |mhm|
          </button>
          <button
            type="button"
            onClick={() => insertToken('|yeah| ')}
            title="Backchanneling agreement"
            className="px-2 py-1 text-xs font-mono font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 transition cursor-pointer"
          >
            + |yeah|
          </button>
        </div>

        <textarea
          ref={textareaRef}
          rows={4}
          value={script}
          dir={isArabic ? 'rtl' : 'ltr'}
          onChange={(e) => setScript(e.target.value)}
          placeholder="Type or paste script. Use '...' for pauses."
          className={`w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-base text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition leading-relaxed resize-y ${
            isArabic ? 'font-serif text-lg text-right' : 'font-sans'
          }`}
        />

        <div className="flex items-center justify-between text-xs text-slate-400">
          <p className="flex items-center space-x-1.5">
            <Info className="w-3.5 h-3.5 text-slate-500" />
            <span>Ellipses (...) control pacing and authoritative breath pauses in Gemini 3.8.</span>
          </p>
          <button
            type="button"
            onClick={() => setScript('Evertrust... for logistics and supplies. ... Be with us.')}
            className="text-amber-400 hover:underline cursor-pointer"
          >
            Reset Script
          </button>
        </div>
      </div>

      {/* Production Trigger Button */}
      <button
        onClick={onGenerate}
        disabled={isGenerating || !script.trim()}
        className={`w-full relative group overflow-hidden py-4 px-6 rounded-2xl font-bold text-base transition-all duration-300 flex items-center justify-center space-x-3 cursor-pointer shadow-xl ${
          isGenerating || !script.trim()
            ? 'bg-slate-800 text-slate-500 border border-slate-700/60 cursor-not-allowed'
            : 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/25 hover:shadow-amber-500/40 border border-amber-300/40 active:scale-[0.99]'
        }`}
      >
        {isGenerating ? (
          <>
            <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            <span>Synthesizing Voiceover with Gemini 3.8 Flash TTS...</span>
          </>
        ) : (
          <>
            <div className="p-1.5 rounded-lg bg-slate-950/15 group-hover:scale-110 transition-transform">
              <Mic2 className="w-5 h-5 text-slate-950" />
            </div>
            <span className="tracking-wide">
              Generate Master Voiceover (gemini-3.8-flash-tts)
            </span>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-xs font-mono font-medium rounded bg-slate-950/20 text-slate-900 border border-slate-950/20">
              Ctrl+Enter
            </span>
          </>
        )}
      </button>
    </div>
  );
};
