import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ScriptWorkbench } from './components/ScriptWorkbench';
import { AudioMasterDeck } from './components/AudioMasterDeck';
import { TakesHistory } from './components/TakesHistory';
import { AudioTake, ScriptPreset } from './types/tts';
import {
  DEFAULT_USER_PROMPT,
  DEFAULT_USER_SCRIPT,
  DEFAULT_VOICE_ID,
  SCRIPT_PRESETS,
} from './data/presets';
import { base64ToBlobUrl } from './utils/audioPlayer';
import { AlertCircle, CheckCircle2, ShieldCheck, Sparkles, Volume2 } from 'lucide-react';

export default function App() {
  const [script, setScript] = useState<string>(DEFAULT_USER_SCRIPT);
  const [stylePrompt, setStylePrompt] = useState<string>(DEFAULT_USER_PROMPT);
  const [selectedVoice, setSelectedVoice] = useState<string>(DEFAULT_VOICE_ID);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.8-flash-tts');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [currentTake, setCurrentTake] = useState<AudioTake | null>(null);
  const [takes, setTakes] = useState<AudioTake[]>([]);

  // Generation function
  const handleGenerate = useCallback(async () => {
    if (!script.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: script,
          promptStyle: stylePrompt,
          voiceId: selectedVoice,
          voiceName: selectedVoice,
          model: selectedModel,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to synthesize speech.');
        return;
      }

      const audioUrl = base64ToBlobUrl(data.audioBase64, data.mimeType);

      const newTake: AudioTake = {
        id: `take-${Date.now()}`,
        takeNumber: takes.length + 1,
        text: data.text,
        promptStyle: data.promptStyle,
        voiceId: data.voiceId || selectedVoice,
        voiceName: data.voiceName,
        model: data.model,
        audioBase64: data.audioBase64,
        mimeType: data.mimeType,
        audioUrl,
        duration: 0,
        createdAt: data.generatedAt,
      };

      setCurrentTake(newTake);
      setTakes((prev) => [newTake, ...prev]);
    } catch (err: any) {
      setError(err?.message || 'Speech generation encountered a network error.');
    } finally {
      setIsGenerating(false);
    }
  }, [script, stylePrompt, selectedVoice, selectedModel, isGenerating, takes.length]);

  // Keyboard shortcut: Ctrl+Enter or Cmd+Enter to generate
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleGenerate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGenerate]);

  // Reset to initial user brief
  const handleResetToDefault = () => {
    setScript(DEFAULT_USER_SCRIPT);
    setStylePrompt(DEFAULT_USER_PROMPT);
    setSelectedVoice(DEFAULT_VOICE_ID);
    setSelectedModel('gemini-3.8-flash-tts');
    setError(null);
  };

  // Apply a preset
  const handleApplyPreset = (preset: ScriptPreset) => {
    setScript(preset.text);
    setStylePrompt(preset.stylePrompt);
    setSelectedVoice(preset.voiceId);
  };

  // Select historical take
  const handleSelectTake = (take: AudioTake) => {
    setCurrentTake(take);
  };

  // Clear takes history
  const handleClearHistory = () => {
    takes.forEach((t) => {
      try {
        URL.revokeObjectURL(t.audioUrl);
      } catch {}
    });
    setTakes([]);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      <Header onResetToDefault={handleResetToDefault} isGenerating={isGenerating} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Logistics Brief Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 p-6 border border-slate-800 shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-amber-500/10 via-transparent to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Evertrust Logistics Audio Engine</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Corporate Logistics &amp; Supply Chain Voiceover Studio
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Powered by <strong className="text-amber-400 font-semibold font-mono">gemini-3.8-flash-tts</strong> with acoustic style prompting. Synthesizing deep, authoritative, and cinematic voiceovers with customized pacing and punctuation pause control.
              </p>
            </div>

            <div className="shrink-0 flex items-center space-x-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !script.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow-lg shadow-amber-500/20 disabled:opacity-50"
              >
                <Volume2 className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                <span>Synthesize Voiceover</span>
              </button>
            </div>
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 flex items-start space-x-3 text-sm shadow-lg">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-semibold text-rose-300">Synthesis Error</h4>
              <p className="text-xs leading-relaxed text-rose-200/90">{error}</p>
            </div>
          </div>
        )}

        {/* 2-Column Studio Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Script Workbench (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <ScriptWorkbench
              script={script}
              setScript={setScript}
              stylePrompt={stylePrompt}
              setStylePrompt={setStylePrompt}
              selectedVoice={selectedVoice}
              setSelectedVoice={setSelectedVoice}
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
              isGenerating={isGenerating}
              onGenerate={handleGenerate}
              onApplyPreset={handleApplyPreset}
            />
          </div>

          {/* Right Column: Audio Master Deck & Archive (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <AudioMasterDeck
              currentTake={currentTake}
              isGenerating={isGenerating}
              onGenerateQuick={handleGenerate}
            />

            <TakesHistory
              takes={takes}
              activeTakeId={currentTake?.id || null}
              onSelectTake={handleSelectTake}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>
      </main>

      {/* Studio Specs Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/90 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-amber-500/70" />
            <span className="font-semibold text-slate-400">Evertrust Logistics &amp; Supplies</span>
            <span>•</span>
            <span>Acoustic AI Voiceover Suite</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px] font-mono text-slate-400">
            <span>Model: gemini-3.8-flash-tts</span>
            <span>•</span>
            <span>24,000 Hz RIFF WAV</span>
            <span>•</span>
            <span>Mono 16-bit PCM</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
