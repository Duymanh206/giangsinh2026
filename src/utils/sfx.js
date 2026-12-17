import audioPlayer from './audioPlayer';

let sfxCtx = null;
let noiseBuffer = null;

function getSfxContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sfxCtx) {
    sfxCtx = new AudioCtx();
  }
  if (sfxCtx.state === 'suspended') {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/**
 * Rung nhẹ trên điện thoại hỗ trợ Vibration API (an toàn trên iOS/Safari)
 */
export function triggerHaptic(duration = 25) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(duration);
    }
  } catch {
    // Bỏ qua nếu trình duyệt không hỗ trợ
  }
}

/**
 * Tiếng chuông leng keng nhẹ (jingle bell / chime) khi mở khóa hoặc mở/nhận phiếu quà tặng
 */
export function playChimeSfx() {
  if (audioPlayer.isMuted) return;
  try {
    const ctx = getSfxContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [1046.5, 1318.51, 1567.98, 2093.0]; // C6 - E6 - G6 - C7

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const shimmer = ctx.createOscillator();
      const gain = ctx.createGain();
      const shimmerGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      shimmer.type = 'triangle';
      shimmer.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

      shimmerGain.gain.setValueAtTime(0.0001, start);
      shimmerGain.gain.linearRampToValueAtTime(0.03, start + 0.01);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);

      osc.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      shimmer.start(start);
      osc.stop(start + 0.6);
      shimmer.stop(start + 0.28);
    });
  } catch {
    // Bỏ qua lỗi âm thanh nếu trình duyệt chặn autoplay
  }
}

/**
 * Tiếng pháo hoa lách tách / lấp lánh nhẹ khi bấm nút thả điều ước
 */
export function playFireworkSfx() {
  if (audioPlayer.isMuted) return;
  try {
    const ctx = getSfxContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Tiếng bung nhẹ (soft pop)
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(240, now);
    popOsc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
    popGain.gain.setValueAtTime(0.001, now);
    popGain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.18);

    // 2. Tiếng lách tách nhẹ (filtered noise crackle)
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.Q.setValueAtTime(1.6, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now + 0.03);
    noiseGain.gain.linearRampToValueAtTime(0.08, now + 0.07);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now + 0.03);
    noise.stop(now + 0.46);

    // 3. Vài tia sao lấp lánh cao (sparkles)
    const sparkleFreqs = [1760, 2349.32, 2637.02, 3135.96];
    sparkleFreqs.forEach((freq, idx) => {
      const start = now + 0.08 + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Bỏ qua lỗi âm thanh
  }
}
