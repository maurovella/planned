import {
  selectReward,
  detectMilestone,
  setRng,
  resetRng,
  resetDailyLargeCount,
} from './RewardEngine';
import {
  RewardContext,
  RewardSettings,
  DEFAULT_REWARD_SETTINGS,
  MICROCOPY_STANDARD,
  MICROCOPY_MILESTONE,
} from './types';

function makeCtx(overrides: Partial<Omit<RewardContext, 'milestone'>> & { milestone?: RewardContext['milestone'] } = {}): RewardContext {
  return {
    taskId: 'task-1',
    projectId: 'proj-1',
    sprintId: null,
    taskDifficulty: 3,
    taskImpact: null,
    completionCountToday: 1,
    totalIncompleteInList: 5,
    totalInSprint: 0,
    completedInSprint: 0,
    milestone: 'none',
    timestamp: Date.now(),
    ...overrides,
  };
}

function makeSettings(overrides: Partial<RewardSettings> = {}): RewardSettings {
  return { ...DEFAULT_REWARD_SETTINGS, ...overrides };
}

describe('RewardEngine', () => {
  beforeEach(() => {
    resetRng();
    resetDailyLargeCount();
  });

  // ── Intensity = off ──────────────────────────────────────────────

  describe('when intensity is off', () => {
    it('should return base ack with all effects disabled', () => {
      const ctx = makeCtx({ milestone: 'list_cleared' });
      const d = selectReward(ctx, makeSettings({ rewardIntensity: 'off' }));

      expect(d.visualVariant).toBe('none');
      expect(d.sound).toBe(false);
      expect(d.haptic).toBe(false);
      expect(d.confetti).toBe(false);
      expect(d.microcopy).toBeNull();
      expect(d.milestoneType).toBe('none');
    });

    it('should not produce confetti even on milestone', () => {
      const ctx = makeCtx({ milestone: 'sprint_goal_hit' });
      const d = selectReward(ctx, makeSettings({ rewardIntensity: 'off' }));
      expect(d.confetti).toBe(false);
    });
  });

  // ── Intensity = subtle ────────────────────────────────────────────

  describe('when intensity is subtle', () => {
    it('should use subtle visual variant and no microcopy', () => {
      const d = selectReward(makeCtx(), makeSettings({ rewardIntensity: 'subtle' }));
      expect(d.visualVariant).toBe('subtle');
      expect(d.microcopy).toBeNull();
    });
  });

  // ── Intensity = standard ─────────────────────────────────────────

  describe('when intensity is standard', () => {
    it('should use standard visual variant and include microcopy', () => {
      setRng(() => 0);
      const d = selectReward(makeCtx(), makeSettings());
      expect(d.visualVariant).toBe('standard');
      expect(d.microcopy).toBe(MICROCOPY_STANDARD[0]);
    });

    it('should pick milestone microcopy when milestone is set', () => {
      setRng(() => 0);
      const ctx = makeCtx({ milestone: 'list_cleared' });
      const d = selectReward(ctx, makeSettings());
      expect(d.microcopy).toBe(MICROCOPY_MILESTONE[0]);
    });
  });

  // ── Variability = none ───────────────────────────────────────────

  describe('variability=none', () => {
    it('should never produce confetti even on milestone', () => {
      const ctx = makeCtx({ milestone: 'list_cleared' });
      const d = selectReward(ctx, makeSettings({ variability: 'none' }));
      expect(d.confetti).toBe(false);
    });
  });

  // ── Variability = milestones ─────────────────────────────────────

  describe('variability=milestones', () => {
    it('should produce confetti on milestone', () => {
      const ctx = makeCtx({ milestone: 'sprint_goal_hit' });
      const d = selectReward(ctx, makeSettings({ variability: 'milestones' }));
      expect(d.confetti).toBe(true);
    });

    it('should not produce confetti on non-milestone', () => {
      const ctx = makeCtx({ milestone: 'none' });
      const d = selectReward(ctx, makeSettings({ variability: 'milestones' }));
      expect(d.confetti).toBe(false);
    });

    it('should respect daily large reward cap', () => {
      const settings = makeSettings({ variability: 'milestones', largeRewardCapPerDay: 2 });
      const ctx = makeCtx({ milestone: 'every_n_tasks' });

      // First two should get confetti
      expect(selectReward(ctx, settings).confetti).toBe(true);
      expect(selectReward(ctx, settings).confetti).toBe(true);
      // Third should be capped
      expect(selectReward(ctx, settings).confetti).toBe(false);
    });
  });

  // ── Variability = bounded_random ──────────────────────────────────

  describe('variability=bounded_random', () => {
    it('should produce confetti on milestone within cap', () => {
      const ctx = makeCtx({ milestone: 'list_cleared' });
      const d = selectReward(ctx, makeSettings({ variability: 'bounded_random' }));
      expect(d.confetti).toBe(true);
    });

    it('should produce sparkle_alt with low RNG value and high difficulty', () => {
      setRng(() => 0.01); // very low — should trigger cosmetic variant
      const ctx = makeCtx({ taskDifficulty: 5, taskImpact: 5 });
      const d = selectReward(ctx, makeSettings({ variability: 'bounded_random' }));
      expect(d.visualVariant).toBe('sparkle_alt');
    });

    it('should not produce sparkle_alt when RNG is high', () => {
      setRng(() => 0.99);
      const ctx = makeCtx({ taskDifficulty: 1, taskImpact: null });
      const d = selectReward(ctx, makeSettings({ variability: 'bounded_random' }));
      expect(d.visualVariant).toBe('standard');
    });

    it('should cap cosmetic probability at 20%', () => {
      // Even with max difficulty/impact, probability should be bounded
      setRng(() => 0.19); // Just below 20%
      const ctx = makeCtx({ taskDifficulty: 5, taskImpact: 5 });
      const d = selectReward(ctx, makeSettings({ variability: 'bounded_random' }));
      expect(d.visualVariant).toBe('sparkle_alt');

      resetDailyLargeCount();
      setRng(() => 0.21); // Above 20%
      const d2 = selectReward(ctx, makeSettings({ variability: 'bounded_random' }));
      expect(d2.visualVariant).toBe('standard');
    });
  });

  // ── Sound/haptic respects settings ───────────────────────────────

  describe('sound and haptic settings', () => {
    it('should set sound based on settings.sound', () => {
      const d1 = selectReward(makeCtx(), makeSettings({ sound: true }));
      expect(d1.sound).toBe(true);

      const d2 = selectReward(makeCtx(), makeSettings({ sound: false }));
      expect(d2.sound).toBe(false);
    });

    it('should set haptic based on settings.haptics', () => {
      const d1 = selectReward(makeCtx(), makeSettings({ haptics: true }));
      expect(d1.haptic).toBe(true);

      const d2 = selectReward(makeCtx(), makeSettings({ haptics: false }));
      expect(d2.haptic).toBe(false);
    });
  });

  // ── Seeded RNG determinism ────────────────────────────────────────

  describe('seeded RNG determinism', () => {
    it('should produce identical results with same RNG sequence', () => {
      let callIndex = 0;
      const sequence = [0.3, 0.7, 0.1, 0.9];
      setRng(() => sequence[callIndex++ % sequence.length]);

      const ctx = makeCtx({ taskDifficulty: 5, taskImpact: 5 });
      const settings = makeSettings({ variability: 'bounded_random' });
      const d1 = selectReward(ctx, settings);

      // Reset and replay
      callIndex = 0;
      resetDailyLargeCount();
      const d2 = selectReward(ctx, settings);

      expect(d1).toEqual(d2);
    });
  });

  // ── Milestone detection ──────────────────────────────────────────

  describe('detectMilestone', () => {
    it('should return list_cleared when last incomplete task', () => {
      const result = detectMilestone({
        taskId: 't1', projectId: 'p1', sprintId: null,
        taskDifficulty: 3, taskImpact: null,
        completionCountToday: 1, totalIncompleteInList: 1,
        totalInSprint: 0, completedInSprint: 0,
        timestamp: Date.now(),
      });
      expect(result).toBe('list_cleared');
    });

    it('should return sprint_goal_hit when all sprint tasks done', () => {
      const result = detectMilestone({
        taskId: 't1', projectId: 'p1', sprintId: 'sprint-1',
        taskDifficulty: 3, taskImpact: null,
        completionCountToday: 3, totalIncompleteInList: 5,
        totalInSprint: 4, completedInSprint: 3,
        timestamp: Date.now(),
      });
      expect(result).toBe('sprint_goal_hit');
    });

    it('should prefer sprint_goal_hit over list_cleared when last task is in sprint', () => {
      const result = detectMilestone({
        taskId: 't1', projectId: 'p1', sprintId: 'sprint-1',
        taskDifficulty: 3, taskImpact: null,
        completionCountToday: 3, totalIncompleteInList: 1,
        totalInSprint: 3, completedInSprint: 2,
        timestamp: Date.now(),
      });
      expect(result).toBe('sprint_goal_hit');
    });

    it('should return every_n_tasks at multiples of 5', () => {
      const result = detectMilestone({
        taskId: 't1', projectId: 'p1', sprintId: null,
        taskDifficulty: 3, taskImpact: null,
        completionCountToday: 10, totalIncompleteInList: 5,
        totalInSprint: 0, completedInSprint: 0,
        timestamp: Date.now(),
      });
      expect(result).toBe('every_n_tasks');
    });

    it('should return none when no milestone conditions met', () => {
      const result = detectMilestone({
        taskId: 't1', projectId: 'p1', sprintId: null,
        taskDifficulty: 3, taskImpact: null,
        completionCountToday: 3, totalIncompleteInList: 5,
        totalInSprint: 0, completedInSprint: 0,
        timestamp: Date.now(),
      });
      expect(result).toBe('none');
    });

    it('should not trigger every_n_tasks at 0', () => {
      const result = detectMilestone({
        taskId: 't1', projectId: 'p1', sprintId: null,
        taskDifficulty: 3, taskImpact: null,
        completionCountToday: 0, totalIncompleteInList: 5,
        totalInSprint: 0, completedInSprint: 0,
        timestamp: Date.now(),
      });
      expect(result).toBe('none');
    });
  });
});
