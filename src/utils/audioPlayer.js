/**
 * AudioPlayer hỗ trợ:
 * 1. Phát file nhạc .mp3/.ogg/.wav đặt trong thư mục public/music/
 * 2. Fallback nhẹ nhàng bằng Web Audio Music Box ("We Wish You a Merry Christmas")
 *    khi thư mục public/music/ chưa có file nhạc.
 */

const NOTE_FREQ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

// Giai điệu "We Wish You a Merry Christmas" (nốt, số phách)
const MELODY = [
  ['D4', 1],
  ['G4', 1],
  ['G4', 0.5],
  ['A4', 0.5],
  ['G4', 0.5],
  ['Fs4', 0.5],
  ['E4', 1],
  ['E4', 1],
  ['E4', 1],
  ['A4', 1],
  ['A4', 0.5],
  ['B4', 0.5],
  ['A4', 0.5],
  ['G4', 0.5],
  ['Fs4', 1],
  ['D4', 1],
  ['D4', 1],
  ['B4', 1],
  ['B4', 0.5],
  ['C5', 0.5],
  ['B4', 0.5],
  ['A4', 0.5],
  ['G4', 1],
  ['E4', 1],
  ['D4', 0.5],
  ['D4', 0.5],
  ['E4', 1],
  ['A4', 1],
  ['Fs4', 1],
  ['G4', 2],
  [null, 1],
];

class ChristmasAudioPlayer {
  constructor() {
    this.audio = null;
    this.src = null;
    this.volume = 0.45;
    this.enableFallback = true;
    this.isPlaying = false;

    // Web Audio fallback state
    this.ctx = null;
    this.masterGain = null;
    this.noteTimer = null;
    this.melodyIndex = 0;
  }

  configure({ src = null, volume = 0.45, enableFallbackMusicBox = true } = {}) {
    this.src = src;
    this.volume = volume;
    this.enableFallback = enableFallbackMusicBox;

    if (this.src && !this.audio) {
      this.audio = new Audio(this.src);
      this.audio.loop = true;
      this.audio.volume = this.volume;
      this.audio.preload = 'auto';
    }
  }

  async play() {
    if (this.isPlaying) return true;

    // Ưu tiên phát file nhạc thật trong public/music/
    if (this.src && this.audio) {
      try {
        this.audio.volume = this.volume;
        await this.audio.play();
        this.isPlaying = true;
        return true;
      } catch (err) {
        // Nếu file không phát được, thử fallback nếu bật
        if (!this.enableFallback) return false;
      }
    }

    if (!this.enableFallback) return false;
    return this._startMusicBox();
  }

  pause() {
    this.isPlaying = false;
    if (this.audio) {
      this.audio.pause();
    }
    this._stopMusicBox();
  }

  async toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  _startMusicBox() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume * 0.28;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.isPlaying = true;
      this._scheduleNextNote();
      return true;
    } catch {
      return false;
    }
  }

  _scheduleNextNote() {
    if (!this.isPlaying || !this.ctx) return;

    const [note, beats] = MELODY[this.melodyIndex % MELODY.length];
    this.melodyIndex = (this.melodyIndex + 1) % MELODY.length;

    const beatDurationMs = 460;
    const durationSec = (beats * beatDurationMs) / 1000;

    if (note && NOTE_FREQ[note]) {
      this._playBellTone(NOTE_FREQ[note], durationSec);
    }

    this.noteTimer = window.setTimeout(() => {
      this._scheduleNextNote();
    }, beats * beatDurationMs);
  }

  _playBellTone(freq, durationSec) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(durationSec * 1.4, 0.7));

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(durationSec * 1.5, 0.8));
    overtone.stop(now + 0.4);
  }

  _stopMusicBox() {
    if (this.noteTimer) {
      clearTimeout(this.noteTimer);
      this.noteTimer = null;
    }
  }
}

export const audioPlayer = new ChristmasAudioPlayer();
export default audioPlayer;
