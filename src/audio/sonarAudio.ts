import type { RarityTier } from '../types';

class SonarAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delaySec = 0,
    endFreq?: number,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playDiveStart(): void {
    this.playTone(520, 0.28, 'sine', 0.06, 0, 390);
    this.playTone(780, 0.22, 'triangle', 0.035, 0.08, 620);
  }

  playInvalid(): void {
    this.playTone(170, 0.09, 'triangle', 0.07, 0, 140);
    this.playTone(145, 0.11, 'triangle', 0.06, 0.09, 120);
  }

  playUrgentTick(): void {
    this.playTone(880, 0.06, 'sine', 0.035);
  }

  playTierLock(tier: RarityTier): void {
    switch (tier) {
      case 'miss':
        this.playTone(140, 0.28, 'sawtooth', 0.04, 0, 95);
        break;
      case 'surface':
        this.playTone(340, 0.18, 'sine', 0.06);
        break;
      case 'trap':
        this.playTone(360, 0.12, 'triangle', 0.06, 0, 290);
        this.playTone(290, 0.16, 'triangle', 0.05, 0.1);
        break;
      case 'mid':
        this.playTone(440, 0.16, 'sine', 0.06);
        this.playTone(554.37, 0.22, 'sine', 0.06, 0.09);
        break;
      case 'rare':
        this.playTone(493.88, 0.16, 'sine', 0.06);
        this.playTone(659.25, 0.26, 'sine', 0.065, 0.08);
        break;
      case 'deep':
        this.playTone(523.25, 0.16, 'sine', 0.06);
        this.playTone(659.25, 0.18, 'sine', 0.06, 0.07);
        this.playTone(783.99, 0.3, 'triangle', 0.05, 0.14);
        break;
      case 'krillion':
        this.playTone(587.33, 0.18, 'sine', 0.065);
        this.playTone(880, 0.22, 'sine', 0.06, 0.07);
        this.playTone(1174.66, 0.42, 'sine', 0.065, 0.15);
        this.playTone(1760, 0.45, 'triangle', 0.03, 0.22);
        break;
    }
  }
}

export const sonarAudio = new SonarAudioEngine();
