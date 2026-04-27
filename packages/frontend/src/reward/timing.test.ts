import { TIMING } from './types';

describe('Timing Constants', () => {
  it('should have immediate feedback within 100ms', () => {
    expect(TIMING.IMMEDIATE_FEEDBACK_MAX).toBeLessThanOrEqual(100);
  });

  it('should start checkmark animation between 80-180ms', () => {
    expect(TIMING.CHECKMARK_START).toBeGreaterThanOrEqual(80);
    expect(TIMING.CHECKMARK_END).toBeLessThanOrEqual(180);
    expect(TIMING.CHECKMARK_START).toBeLessThan(TIMING.CHECKMARK_END);
  });

  it('should start sparkle between 150-450ms', () => {
    expect(TIMING.SPARKLE_START).toBeGreaterThanOrEqual(150);
    expect(TIMING.SPARKLE_END).toBeLessThanOrEqual(450);
    expect(TIMING.SPARKLE_START).toBeLessThan(TIMING.SPARKLE_END);
  });

  it('should have sparkle start after checkmark starts', () => {
    expect(TIMING.SPARKLE_START).toBeGreaterThan(TIMING.CHECKMARK_START);
  });

  it('should have total motion budget at most 900ms', () => {
    expect(TIMING.TOTAL_BUDGET).toBeLessThanOrEqual(900);
  });

  it('should have all animation phases within total budget', () => {
    expect(TIMING.CHECKMARK_END).toBeLessThanOrEqual(TIMING.TOTAL_BUDGET);
    expect(TIMING.SPARKLE_END).toBeLessThanOrEqual(TIMING.TOTAL_BUDGET);
  });
});
