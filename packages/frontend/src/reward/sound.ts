// ── Sound Playback ──────────────────────────────────────────────────
// Spec: 50–120ms duration, fast attack (2–5ms), short decay (30–80ms)
// Spectral emphasis ~500Hz–3kHz, low loudness, no layered fanfare

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

export type SoundVariant = 'complete' | 'milestone';

export function playCompletionSound(variant: SoundVariant = 'complete'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  // Low loudness — well below notification level
  const maxGain = 0.08;
  // Fast attack 3ms, then decay
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(maxGain, now + 0.003);

  if (variant === 'complete') {
    // Primary tone ~1.2kHz, 70ms total
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(1600, now + 0.04);
    osc.connect(gain);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.start(now);
    osc.stop(now + 0.08);

    // Second harmonic at 600Hz for warmth (lower volume)
    const gainHarmonic = ctx.createGain();
    gainHarmonic.connect(ctx.destination);
    gainHarmonic.gain.setValueAtTime(0, now);
    gainHarmonic.gain.linearRampToValueAtTime(maxGain * 0.35, now + 0.003);
    gainHarmonic.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    const oscHarmonic = ctx.createOscillator();
    oscHarmonic.type = 'sine';
    oscHarmonic.frequency.setValueAtTime(600, now);
    oscHarmonic.frequency.exponentialRampToValueAtTime(800, now + 0.04);
    oscHarmonic.connect(gainHarmonic);
    oscHarmonic.start(now);
    oscHarmonic.stop(now + 0.08);
  } else {
    // Milestone: two-tone chirp with wider interval, still ≤120ms
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1000, now);
    osc1.frequency.exponentialRampToValueAtTime(1800, now + 0.04);
    osc1.connect(gain);
    osc1.start(now);
    osc1.stop(now + 0.05);

    const gain2 = ctx.createGain();
    gain2.connect(ctx.destination);
    gain2.gain.setValueAtTime(0, now + 0.05);
    gain2.gain.linearRampToValueAtTime(maxGain, now + 0.053);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1800, now + 0.05);
    osc2.frequency.exponentialRampToValueAtTime(2400, now + 0.10);
    osc2.connect(gain2);
    osc2.start(now + 0.05);
    osc2.stop(now + 0.12);
  }
}

// For testing — allow mocking
export const _testHooks = {
  getAudioContext,
};
