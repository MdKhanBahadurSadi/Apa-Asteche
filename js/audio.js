export class SoundEngine {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = true;
  }

  ensureAudioContext() {
    if (!this.soundEnabled) return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    } catch (_) {}
  }

  playCollectSound(isFlag) {
    if (isFlag) {
      this.playTone(587.33, 0.11, 'triangle', 0.11, 0);
      this.playTone(880, 0.18, 'triangle', 0.11, 0.09);
    } else {
      this.playTone(660, 0.11, 'sine', 0.09, 0);
    }
  }

  playHitSound() {
    this.playTone(190, 0.22, 'sawtooth', 0.12, 0);
    this.playTone(130, 0.28, 'square', 0.1, 0.12);
  }

  playPopSound() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } catch (_) {}
  }

  playBoingSound() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(580, ctx.currentTime + 0.12);
      osc.frequency.linearRampToValueAtTime(480, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.22);
    } catch (_) {}
  }

  playVoiceMessageChime() {
    this.playTone(523.25, 0.14, 'sine', 0.1, 0);
    this.playTone(659.25, 0.14, 'sine', 0.1, 0.12);
    this.playTone(783.99, 0.24, 'triangle', 0.12, 0.24);
  }

  playTakeoffSound() {
    this.playTone(440, 0.12, 'triangle', 0.1, 0);
    this.playTone(554.37, 0.12, 'triangle', 0.1, 0.1);
    this.playTone(659.25, 0.2, 'triangle', 0.12, 0.2);
  }

  playUTurnSound() {
    this.playTone(523.25, 0.14, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.1, 0.12);
    this.playTone(783.99, 0.14, 'triangle', 0.1, 0.24);
    this.playTone(1046.5, 0.28, 'triangle', 0.12, 0.36);
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    if (this.soundEnabled) {
      this.ensureAudioContext();
    }
    return this.soundEnabled;
  }
}

export const soundEngine = new SoundEngine();
