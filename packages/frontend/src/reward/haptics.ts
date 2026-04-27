// ── Haptic Feedback ─────────────────────────────────────────────────
// Single light pulse ~10–20ms; optional second tiny pulse for milestones
// Always respect OS disable

export function isHapticsSupported(): boolean {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator;
}

export type HapticPattern = 'complete' | 'milestone';

export function triggerHaptic(pattern: HapticPattern = 'complete'): void {
  if (!isHapticsSupported()) return;

  try {
    if (pattern === 'complete') {
      // Single light pulse ~15ms
      navigator.vibrate(15);
    } else {
      // Milestone: two pulses — 15ms, 30ms pause, 10ms
      navigator.vibrate([15, 30, 10]);
    }
  } catch {
    // Silently fail — haptics is non-critical
  }
}
