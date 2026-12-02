import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  Copy,
  Check,
  Music,
  Radio,
  Sliders,
  Sparkles,
  Maximize2,
  Share2,
  Layers,
  Activity,
  ShieldCheck,
  Anchor,
  Globe2,
} from 'lucide-react';
import { AudioTake } from '../types/tts';
import {
  formatTime,
  downloadWav,
  CinematicAmbienceGenerator,
} from '../utils/audioPlayer';

interface AudioMasterDeckProps {
  currentTake: AudioTake | null;
  isGenerating: boolean;
  onGenerateQuick: () => void;
}

export const AudioMasterDeck: React.FC<AudioMasterDeckProps> = ({
  currentTake,
  isGenerating,
  onGenerateQuick,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isLooping, setIsLooping] = useState(false);
  const [copied, setCopied] = useState(false);

  // Cinematic Underscore Bed
  const [ambientActive, setAmbientActive] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(0.25);
  const ambienceRef = useRef<CinematicAmbienceGenerator | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize ambience generator
  useEffect(() => {
    ambienceRef.current = new CinematicAmbienceGenerator();
    return () => {
      ambienceRef.current?.stop();
    };
  }, []);

  // Update ambience volume
  useEffect(() => {
    if (ambienceRef.current) {
      ambienceRef.current.setVolume(ambientVolume);
    }
  }, [ambientVolume]);

  const toggleAmbience = () => {
    if (!ambienceRef.current) return;
    if (ambientActive) {
      ambienceRef.current.stop();
      setAmbientActive(false);
    } else {
      ambienceRef.current.start(ambientVolume);
      setAmbientActive(true);
    }
  };

  // Setup audio on currentTake change
  useEffect(() => {
    if (!currentTake) return;

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(currentTake.audioUrl);
    audio.volume = isMuted ? 0 : volume;
    audio.playbackRate = playbackRate;
    audio.loop = isLooping;

    audio.onloadedmetadata = () => {
      setDuration(audio.duration || 4.5);
      setCurrentTime(0);
    };

    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime);
    };

    audio.onended = () => {
      if (!isLooping) {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };

    audioRef.current = audio;

    // Auto-play new take
    audio.play().then(() => {
      setIsPlaying(true);
    }).catch((e) => {
      console.log('Autoplay prevented by browser:', e);
      setIsPlaying(false);
    });

    return () => {
      audio.pause();
    };
  }, [currentTake]);

  // Handle play/pause
  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(console.error);
    }
  };

  // Keyboard shortcut: Space to toggle play
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'TEXTAREA' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  // Restart
  const handleRestart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().then(() => setIsPlaying(true));
  };

  // Scrubber change
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  // Speed change
  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  // Volume change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  // Mute toggle
  const toggleMute = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      setIsMuted(false);
      audioRef.current.volume = volume || 0.8;
    } else {
      setIsMuted(true);
      audioRef.current.volume = 0;
    }
  };

  // Copy Data URL
  const handleCopy = () => {
    if (!currentTake) return;
    navigator.clipboard.writeText(`data:${currentTake.mimeType};base64,${currentTake.audioBase64}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download
  const handleDownload = () => {
    if (!currentTake) return;
    const name = `Evertrust_Take_${String(currentTake.takeNumber).padStart(2, '0')}_${currentTake.voiceName}.wav`;
    downloadWav(currentTake.audioBase64, name);
  };

  // Interactive Waveform visualizer canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const numBars = 64;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const barWidth = width / numBars;
      const progress = duration > 0 ? currentTime / duration : 0;
      const activeBarIndex = Math.floor(progress * numBars);

      const time = Date.now() * 0.004;

      for (let i = 0; i < numBars; i++) {
        // Base pseudo-random static envelope
        const normalizedPos = i / numBars;
        const envelope = Math.sin(normalizedPos * Math.PI);
        const noise = (Math.sin(i * 1.7) + Math.cos(i * 0.9) + 2) / 4;
        let barHeight = envelope * noise * (height * 0.75);

        // Dynamic motion if playing
        if (isPlaying) {
          const liveFluctuation = Math.sin(time * 3 + i * 0.5) * 8;
          barHeight = Math.max(4, barHeight + liveFluctuation);
        } else {
          barHeight = Math.max(3, barHeight);
        }

        const x = i * barWidth;
        const y = (height - barHeight) / 2;

        const isPast = i <= activeBarIndex;

        // Gradient styling
        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isPast) {
          grad.addColorStop(0, '#f59e0b'); // amber-500
          grad.addColorStop(0.5, '#fbbf24'); // amber-400
          grad.addColorStop(1, '#d97706'); // amber-600
        } else {
          grad.addColorStop(0, '#334155');
          grad.addColorStop(1, '#1e293b');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 1, y, Math.max(1, barWidth - 2), barHeight, 3);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, currentTime, duration]);

  // Is text in Arabic?
  const isArabic = currentTake ? /[\u0600-\u06FF]/.test(currentTake.text) : false;

  return (
    <div className="space-y-6">
      {/* Master Audio Deck Card */}
      <div className="bg-slate-900/90 rounded-2xl p-6 border border-slate-800 shadow-2xl relative overflow-hidden space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide flex items-center space-x-2">
                <span>Master Audio Deck</span>
                {currentTake && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                    Take #{currentTake.takeNumber}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                Studio Acoustic Analysis &amp; Precision Playback
              </p>
            </div>
          </div>

          {currentTake && (
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20 flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>24,000 Hz Master</span>
              </span>
            </div>
          )}
        </div>

        {/* If no audio generated yet */}
        {!currentTake && !isGenerating && (
          <div className="py-14 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
              <Volume2 className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-sm font-bold text-slate-200">
                Studio Ready for Synthesis
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Configure your voice persona prompt and script on the left, then click{' '}
                <strong className="text-amber-400 font-semibold">Generate Master Voiceover</strong> to synthesize the corporate logistics audio.
              </p>
            </div>
            <button
              onClick={onGenerateQuick}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow-lg shadow-amber-500/20"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Generate Take #01 Now</span>
            </button>
          </div>
        )}

        {/* Loading skeleton while generating */}
        {isGenerating && (
          <div className="py-12 text-center space-y-5">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-amber-500/20 border-t-amber-400 animate-spin" />
              <div className="absolute inset-2 rounded-full border-4 border-blue-500/20 border-b-blue-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <Radio className="w-7 h-7 text-amber-400 animate-pulse" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-white tracking-wide">
                Rendering Acoustic Waveform with Gemini 3.8 Flash TTS
              </p>
              <p className="text-xs text-slate-400 font-mono">
                Applying deep baritone timbre &amp; authoritative cadence...
              </p>
            </div>
          </div>
        )}

        {/* Active Audio Visualizer & Transport */}
        {currentTake && !isGenerating && (
          <div className="space-y-6">
            {/* Waveform Canvas */}
            <div className="relative bg-slate-950 rounded-xl p-4 border border-slate-800/90 shadow-inner">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span className="text-slate-300 font-medium">Voice: {currentTake.voiceName}</span>
                </div>
                <div className="space-x-1">
                  <span className="text-amber-400 font-semibold">{formatTime(currentTime)}</span>
                  <span>/</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="relative h-24 w-full flex items-center">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={96}
                  className="w-full h-full cursor-pointer rounded-lg"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    const percent = clickX / rect.width;
                    const target = percent * duration;
                    setCurrentTime(target);
                    if (audioRef.current) {
                      audioRef.current.currentTime = target;
                    }
                  }}
                />
              </div>

              {/* Scrubber slider */}
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.01}
                value={currentTime}
                onChange={handleSeek}
                className="w-full mt-2 accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
              />
            </div>

            {/* Transport Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              {/* Play / Restart / Skip */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={togglePlay}
                  className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/25 active:scale-95 transition cursor-pointer"
                  title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={handleRestart}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition cursor-pointer"
                  title="Replay from start"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Loop button */}
                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    isLooping
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                  title="Loop playback"
                >
                  Loop {isLooping ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Speed Controls */}
              <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-mono">
                {[0.8, 1.0, 1.25, 1.5].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleRateChange(rate)}
                    className={`px-2 py-1 rounded transition cursor-pointer ${
                      playbackRate === rate
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              {/* Volume Slider */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleMute}
                  className="text-slate-400 hover:text-white transition cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded appearance-none"
                />
              </div>
            </div>

            {/* Cinematic Underscore Bed Feature */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950/40 via-slate-950 to-amber-950/20 border border-slate-800/90 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className={`p-1.5 rounded-lg border transition ${
                    ambientActive
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                      : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}>
                    <Music className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Cinematic Commercial Underscore
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Analog harmonic pad bed to test corporate trailer delivery
                    </p>
                  </div>
                </div>

                <button
                  onClick={toggleAmbience}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer border ${
                    ambientActive
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {ambientActive ? 'Underscore: ON' : 'Enable Underscore'}
                </button>
              </div>

              {ambientActive && (
                <div className="flex items-center space-x-3 pt-1">
                  <span className="text-[11px] text-slate-400 font-mono">Bed Level:</span>
                  <input
                    type="range"
                    min={0.05}
                    max={0.6}
                    step={0.05}
                    value={ambientVolume}
                    onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                    className="flex-1 accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded appearance-none"
                  />
                  <span className="text-[11px] text-amber-400 font-mono font-medium">
                    {Math.round(ambientVolume * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* Export & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleDownload}
                  className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow-md shadow-amber-500/20"
                >
                  <Download className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                  <span>Download Master WAV</span>
                </button>

                <button
                  onClick={handleCopy}
                  className="inline-flex items-center space-x-1.5 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium transition cursor-pointer"
                  title="Copy Base64 Data URL"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy Audio URI</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-[11px] text-slate-500 font-mono">
                Format: 24kHz • 16-bit Mono L16 RIFF
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Corporate Logistics Brand Bumper Mockup */}
      {currentTake && (
        <div className="relative rounded-2xl overflow-hidden border border-amber-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/70 p-6 shadow-2xl">
          {/* Subtle background radar circles */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full border border-amber-500/10 pointer-events-none" />
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 rounded-full border border-blue-500/10 pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="text-xs font-semibold text-amber-400 tracking-wider uppercase font-mono">
                  Corporate Video Bumper Synchronizer
                </span>
              </div>
              <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-mono">
                <span className="flex items-center space-x-1">
                  <Globe2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>HQ: GLOBAL SUPPLY</span>
                </span>
              </div>
            </div>

            {/* Synchronized Headline / Subtitle */}
            <div className="py-4 px-5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-center">
              <div className="flex justify-center mb-2">
                <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-400 tracking-widest uppercase">
                    EVERTRUST
                  </span>
                </div>
              </div>
              <blockquote
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`text-lg sm:text-xl font-bold text-white tracking-wide transition-all ${
                  isPlaying ? 'text-amber-300 scale-[1.01]' : 'text-slate-200'
                } ${isArabic ? 'font-serif' : 'font-sans'}`}
              >
                "{currentTake.text}"
              </blockquote>
            </div>

            {/* Telemetry Footer */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono text-slate-400 pt-1">
              <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block">VOICE TALENT</span>
                <span className="text-slate-200 font-semibold">{currentTake.voiceName} (Gemini 3.8)</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block">CADENCE</span>
                <span className="text-amber-400 font-semibold">Authoritative &amp; Steady</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block">TARGET INDUSTRY</span>
                <span className="text-slate-200 font-semibold">Logistics &amp; Supplies</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block">AUDIO BITRATE</span>
                <span className="text-emerald-400 font-semibold">Lossless L16 RIFF</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
