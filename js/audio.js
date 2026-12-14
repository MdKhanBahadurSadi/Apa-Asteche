export class SoundEngine {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = true;
    this.bgAudio1 = null;
    this.bgAudio2 = null;
    this.bgAudio3 = null;
    this.bgAudio4 = null;
    this.bgAudio5 = null;
    this.currentTrack = null;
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

  playTrack(trackName) {
    if (!this.soundEnabled) return;
    this.ensureAudioContext();

    if (!this.bgAudio1) {
      this.bgAudio1 = new Audio('audio/audio1.ogg');
      this.bgAudio1.loop = true;
    }
    if (!this.bgAudio2) {
      this.bgAudio2 = new Audio('audio/audio2.ogg');
      this.bgAudio2.loop = false;
    }
    if (!this.bgAudio3) {
      this.bgAudio3 = new Audio('audio/audio3.ogg');
      this.bgAudio3.loop = true;
    }
    if (!this.bgAudio4) {
      this.bgAudio4 = new Audio('audio/audio4.mp3');
      this.bgAudio4.loop = false;
    }
    if (!this.bgAudio5) {
      this.bgAudio5 = new Audio('audio/audio5.m4a');
      this.bgAudio5.loop = false;
    }

    if (trackName === 'audio1') {
      if (this.bgAudio1 && !this.bgAudio1.paused && this.currentTrack === 'audio1') {
        return;
      }
      if (this.bgAudio2) this.bgAudio2.pause();
      if (this.bgAudio3) this.bgAudio3.pause();
      if (this.bgAudio4) this.bgAudio4.pause();
      if (this.bgAudio5) this.bgAudio5.pause();
      this.currentTrack = 'audio1';
      this.bgAudio1.currentTime = 0;
      this.bgAudio1.play().catch(() => {});
    } else if (trackName === 'audio2') {
      if (this.bgAudio2 && !this.bgAudio2.paused && this.currentTrack === 'audio2') {
        return;
      }
      if (this.bgAudio1) this.bgAudio1.pause();
      if (this.bgAudio3) this.bgAudio3.pause();
      if (this.bgAudio4) this.bgAudio4.pause();
      if (this.bgAudio5) this.bgAudio5.pause();
      this.currentTrack = 'audio2';
      this.bgAudio2.currentTime = 0;
      this.bgAudio2.play().catch(() => {});
    } else if (trackName === 'audio3') {
      if (this.bgAudio3 && !this.bgAudio3.paused && this.currentTrack === 'audio3') {
        return;
      }
      if (this.bgAudio1) this.bgAudio1.pause();
      if (this.bgAudio2) this.bgAudio2.pause();
      if (this.bgAudio4) this.bgAudio4.pause();
      if (this.bgAudio5) this.bgAudio5.pause();
      this.currentTrack = 'audio3';
      this.bgAudio3.currentTime = 0;
      this.bgAudio3.play().catch(() => {});
    } else if (trackName === 'audio4') {
      if (this.bgAudio4 && !this.bgAudio4.paused && this.currentTrack === 'audio4') {
        return;
      }
      if (this.bgAudio1) this.bgAudio1.pause();
      if (this.bgAudio2) this.bgAudio2.pause();
      if (this.bgAudio3) this.bgAudio3.pause();
      if (this.bgAudio5) this.bgAudio5.pause();
      this.currentTrack = 'audio4';
      this.bgAudio4.currentTime = 0;
      this.bgAudio4.play().catch(() => {});
    } else if (trackName === 'audio5') {
      if (this.bgAudio5 && !this.bgAudio5.paused && this.currentTrack === 'audio5') {
        return;
      }
      if (this.bgAudio1) this.bgAudio1.pause();
      if (this.bgAudio2) this.bgAudio2.pause();
      if (this.bgAudio3) this.bgAudio3.pause();
      if (this.bgAudio4) this.bgAudio4.pause();
      this.currentTrack = 'audio5';
      this.bgAudio5.currentTime = 0;
      this.bgAudio5.play().catch(() => {});
    }
  }

  isAudio2Finished() {
    if (this.bgAudio2) {
      if (this.bgAudio2.ended) return true;
      if (!isNaN(this.bgAudio2.duration) && this.bgAudio2.duration > 0) {
        return this.bgAudio2.currentTime >= (this.bgAudio2.duration - 0.2);
      }
    }
    return false;
  }

  getAudio4Duration() {
    if (this.bgAudio4 && !isNaN(this.bgAudio4.duration) && this.bgAudio4.duration > 0) {
      return this.bgAudio4.duration;
    }
    return 17.6;
  }

  isAudio4Finished() {
    if (this.bgAudio4) {
      if (this.bgAudio4.ended) return true;
      if (!isNaN(this.bgAudio4.duration) && this.bgAudio4.duration > 0) {
        return this.bgAudio4.currentTime >= (this.bgAudio4.duration - 0.2);
      }
    }
    return false;
  }

  getAudio5Duration() {
    if (this.bgAudio5 && !isNaN(this.bgAudio5.duration) && this.bgAudio5.duration > 0) {
      return this.bgAudio5.duration;
    }
    return 0;
  }

  isAudio5Finished() {
    if (this.bgAudio5) {
      if (this.bgAudio5.ended) return true;
      if (!isNaN(this.bgAudio5.duration) && this.bgAudio5.duration > 0) {
        return this.bgAudio5.currentTime >= (this.bgAudio5.duration - 0.2);
      }
    }
    return false;
  }

  playBgMusic() {
    if (!this.currentTrack) {
      this.playTrack('audio1');
    } else {
      this.playTrack(this.currentTrack);
    }
  }

  stopBgMusic() {
    if (this.bgAudio1) this.bgAudio1.pause();
    if (this.bgAudio2) this.bgAudio2.pause();
    if (this.bgAudio3) this.bgAudio3.pause();
    if (this.bgAudio4) this.bgAudio4.pause();
    if (this.bgAudio5) this.bgAudio5.pause();
  }

  getAudio2Duration() {
    if (this.bgAudio2 && !isNaN(this.bgAudio2.duration) && this.bgAudio2.duration > 0) {
      return this.bgAudio2.duration;
    }
    return 53.55;
  }

  getAudio2CurrentTime() {
    if (this.bgAudio2) {
      return this.bgAudio2.currentTime;
    }
    return 0;
  }

  getAudio2RemainingTime() {
    if (this.bgAudio2 && !isNaN(this.bgAudio2.duration) && this.bgAudio2.duration > 0 && !this.bgAudio2.paused) {
      return Math.max(0, this.bgAudio2.duration - this.bgAudio2.currentTime);
    }
    return null;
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
      this.playBgMusic();
    } else {
      this.stopBgMusic();
    }
    return this.soundEnabled;
  }
}

export const soundEngine = new SoundEngine();
