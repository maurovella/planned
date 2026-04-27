// ── Accessibility Utilities ──────────────────────────────────────────

// Detect OS-level prefers-reduced-motion
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Determine effective reduce-motion state (OS || in-app override)
export function isReducedMotion(inAppOverride: boolean): boolean {
  return inAppOverride || prefersReducedMotion();
}

// Screen reader announcement via live region
// Throttled: ignores calls within 2s of last announcement
let _lastAnnounceTime = 0;
const ANNOUNCE_THROTTLE_MS = 2000;

let _liveRegion: HTMLElement | null = null;

function getLiveRegion(): HTMLElement {
  if (_liveRegion && document.body.contains(_liveRegion)) return _liveRegion;

  _liveRegion = document.createElement('div');
  _liveRegion.setAttribute('aria-live', 'polite');
  _liveRegion.setAttribute('aria-atomic', 'true');
  _liveRegion.setAttribute('role', 'status');
  _liveRegion.style.position = 'absolute';
  _liveRegion.style.width = '1px';
  _liveRegion.style.height = '1px';
  _liveRegion.style.overflow = 'hidden';
  _liveRegion.style.clip = 'rect(0,0,0,0)';
  _liveRegion.style.whiteSpace = 'nowrap';
  _liveRegion.setAttribute('data-testid', 'reward-live-region');
  document.body.appendChild(_liveRegion);
  return _liveRegion;
}

export function announce(message: string): void {
  if (typeof document === 'undefined') return;

  const now = Date.now();
  if (now - _lastAnnounceTime < ANNOUNCE_THROTTLE_MS) return;
  _lastAnnounceTime = now;

  const region = getLiveRegion();
  // Clear and reset to trigger re-announcement
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

// Reset for tests
export function _resetAnnounce(): void {
  _lastAnnounceTime = 0;
  if (_liveRegion && document.body.contains(_liveRegion)) {
    document.body.removeChild(_liveRegion);
  }
  _liveRegion = null;
}
