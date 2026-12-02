/**
 * Audio helpers for Evertrust Audio Studio
 */

export function base64ToBlobUrl(base64Data: string, mimeType: string = 'audio/wav'): string {
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function downloadWav(base64Data: string, filename: string = 'Evertrust_Voiceover.wav') {
  const url = base64ToBlobUrl(base64Data, 'audio/wav');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Procedural Cinematic Drone / Ambient Corporate Bed
 * Generates an inspiring, deep cinematic harmonic drone (warm D-minor pad)
 * using Web Audio API oscillators and lowpass filters.
 */
export class CinematicAmbienceGenerator {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isPlaying: boolean = false;

  public start(volume: number = 0.25) {
    if (this.isPlaying) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(volume * 0.4, this.ctx.currentTime + 1.2);

      // Low-pass filter for smooth corporate warmth
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, this.ctx.currentTime);
      filter.Q.setValueAtTime(2, this.ctx.currentTime);

      this.masterGain.connect(filter);
      filter.connect(this.ctx.destination);

      // Subtle chords: D2 (73.42Hz), A2 (110Hz), D3 (146.83Hz), F#3 (185Hz)
      const freqs = [73.42, 110.0, 146.83, 185.0];
      this.oscillators = freqs.map((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);

        const subGain = this.ctx!.createGain();
        subGain.gain.setValueAtTime(0.25 / (idx + 1), this.ctx!.currentTime);

        osc.connect(subGain);
        subGain.connect(this.masterGain!);
        osc.start();
        return osc;
      });

      this.isPlaying = true;
    } catch (e) {
      console.warn('AudioContext failed to start ambient drone:', e);
    }
  }

  public setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(volume * 0.4, this.ctx.currentTime);
    }
  }

  public stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    try {
      this.masterGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);
      setTimeout(() => {
        this.oscillators.forEach(osc => {
          try { osc.stop(); } catch {}
        });
        this.oscillators = [];
        try { this.ctx?.close(); } catch {}
        this.ctx = null;
        this.isPlaying = false;
      }, 700);
    } catch (e) {
      this.isPlaying = false;
    }
  }

  public get active(): boolean {
    return this.isPlaying;
  }
}

/**
 * Format seconds into mm:ss.ms
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${tenths}`;
}
