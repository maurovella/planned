import { triggerHaptic, isHapticsSupported } from './haptics';

describe('haptics', () => {
  const originalNavigator = global.navigator;

  afterEach(() => {
    Object.defineProperty(global, 'navigator', {
      value: originalNavigator,
      writable: true,
    });
  });

  describe('isHapticsSupported', () => {
    it('should return true when navigator.vibrate exists', () => {
      Object.defineProperty(global, 'navigator', {
        value: { vibrate: jest.fn() },
        writable: true,
      });
      expect(isHapticsSupported()).toBe(true);
    });

    it('should return false when navigator.vibrate does not exist', () => {
      Object.defineProperty(global, 'navigator', {
        value: {},
        writable: true,
      });
      expect(isHapticsSupported()).toBe(false);
    });
  });

  describe('triggerHaptic', () => {
    it('should call navigator.vibrate(15) for complete pattern', () => {
      const vibrate = jest.fn();
      Object.defineProperty(global, 'navigator', {
        value: { vibrate },
        writable: true,
      });

      triggerHaptic('complete');
      expect(vibrate).toHaveBeenCalledWith(15);
    });

    it('should call navigator.vibrate([15, 30, 10]) for milestone pattern', () => {
      const vibrate = jest.fn();
      Object.defineProperty(global, 'navigator', {
        value: { vibrate },
        writable: true,
      });

      triggerHaptic('milestone');
      expect(vibrate).toHaveBeenCalledWith([15, 30, 10]);
    });

    it('should not throw when vibrate is not supported', () => {
      Object.defineProperty(global, 'navigator', {
        value: {},
        writable: true,
      });

      expect(() => triggerHaptic('complete')).not.toThrow();
    });

    it('should not throw when vibrate throws', () => {
      Object.defineProperty(global, 'navigator', {
        value: {
          vibrate: () => { throw new Error('Permission denied'); },
        },
        writable: true,
      });

      expect(() => triggerHaptic('complete')).not.toThrow();
    });
  });
});
