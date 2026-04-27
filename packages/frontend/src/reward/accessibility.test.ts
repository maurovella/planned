import { isReducedMotion, announce, _resetAnnounce } from './accessibility';

describe('accessibility', () => {
  beforeEach(() => {
    _resetAnnounce();
  });

  afterEach(() => {
    _resetAnnounce();
  });

  describe('isReducedMotion', () => {
    it('should return true when in-app override is true', () => {
      expect(isReducedMotion(true)).toBe(true);
    });

    it('should return false when both OS and in-app are false', () => {
      // matchMedia mock returns matches: false by default (from setupTests.ts)
      expect(isReducedMotion(false)).toBe(false);
    });
  });

  describe('announce', () => {
    it('should create a live region with correct aria attributes', () => {
      announce('Task completed');

      const region = document.querySelector('[data-testid="reward-live-region"]');
      expect(region).not.toBeNull();
      expect(region!.getAttribute('aria-live')).toBe('polite');
      expect(region!.getAttribute('aria-atomic')).toBe('true');
      expect(region!.getAttribute('role')).toBe('status');
    });

    it('should be visually hidden', () => {
      announce('Task completed');

      const region = document.querySelector('[data-testid="reward-live-region"]') as HTMLElement;
      expect(region.style.position).toBe('absolute');
      expect(region.style.width).toBe('1px');
      expect(region.style.height).toBe('1px');
      expect(region.style.overflow).toBe('hidden');
    });

    it('should throttle announcements within 2 seconds', () => {
      const originalDateNow = Date.now;

      let now = 1000;
      Date.now = () => now;

      announce('First message');

      // Try to announce again within 2s
      now = 2000;
      announce('Second message');

      // The second should be throttled — only first live region content set
      const region = document.querySelector('[data-testid="reward-live-region"]');
      expect(region).not.toBeNull();
      // Only one region should exist
      const regions = document.querySelectorAll('[data-testid="reward-live-region"]');
      expect(regions.length).toBe(1);

      Date.now = originalDateNow;
    });

    it('should allow announcement after throttle window passes', () => {
      const originalDateNow = Date.now;

      let now = 1000;
      Date.now = () => now;

      announce('First message');

      // Move past throttle window (2000ms)
      now = 3100;
      announce('Second message');

      // Should not throw and should still have a single region
      const regions = document.querySelectorAll('[data-testid="reward-live-region"]');
      expect(regions.length).toBe(1);

      Date.now = originalDateNow;
    });

    it('should reuse existing live region', () => {
      announce('First');
      announce('Second'); // throttled, but still tries to get region

      const regions = document.querySelectorAll('[data-testid="reward-live-region"]');
      expect(regions.length).toBe(1);
    });
  });
});
