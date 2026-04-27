import {
  RewardContext,
  RewardDecision,
  RewardSettings,
  VisualVariant,
  MilestoneType,
  MICROCOPY_STANDARD,
  MICROCOPY_MILESTONE,
} from './types';

// ── Seeded RNG for deterministic tests ──────────────────────────────

export type RngFn = () => number;

let _rng: RngFn = Math.random;

export function setRng(fn: RngFn): void {
  _rng = fn;
}

export function resetRng(): void {
  _rng = Math.random;
}

// ── Daily large-reward tracking ─────────────────────────────────────

let _dailyLargeCount = 0;
let _dailyDateKey = '';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyLargeCount(): number {
  const key = todayKey();
  if (_dailyDateKey !== key) {
    _dailyDateKey = key;
    _dailyLargeCount = 0;
  }
  return _dailyLargeCount;
}

function incrementDailyLarge(): void {
  getDailyLargeCount(); // ensure date reset
  _dailyLargeCount++;
}

export function resetDailyLargeCount(): void {
  _dailyLargeCount = 0;
  _dailyDateKey = '';
}

// ── Microcopy picker ────────────────────────────────────────────────

function pickMicrocopy(ctx: RewardContext): string {
  if (ctx.milestone !== 'none') {
    const pool = MICROCOPY_MILESTONE;
    return pool[Math.floor(_rng() * pool.length)];
  }
  const pool = MICROCOPY_STANDARD;
  return pool[Math.floor(_rng() * pool.length)];
}

// ── Milestone detection ─────────────────────────────────────────────

const MILESTONE_EVERY_N = 5;

export function detectMilestone(ctx: Omit<RewardContext, 'milestone'>): MilestoneType {
  // List cleared: this was the last incomplete task
  if (ctx.totalIncompleteInList === 1) {
    if (ctx.sprintId && ctx.totalInSprint > 0 && ctx.completedInSprint + 1 >= ctx.totalInSprint) {
      return 'sprint_goal_hit';
    }
    return 'list_cleared';
  }

  // Sprint goal: all sprint tasks done
  if (ctx.sprintId && ctx.totalInSprint > 0 && ctx.completedInSprint + 1 >= ctx.totalInSprint) {
    return 'sprint_goal_hit';
  }

  // Every N tasks
  if (ctx.completionCountToday > 0 && ctx.completionCountToday % MILESTONE_EVERY_N === 0) {
    return 'every_n_tasks';
  }

  return 'none';
}

// ── Base acknowledge (always returned, even with intensity=off) ─────

function baseAckOnly(): RewardDecision {
  return {
    visualVariant: 'none',
    sound: false,
    haptic: false,
    confetti: false,
    microcopy: null,
    milestoneType: 'none',
  };
}

// ── With confetti decorator ─────────────────────────────────────────

function withConfetti(base: RewardDecision): RewardDecision {
  incrementDailyLarge();
  return { ...base, confetti: true };
}

function withCosmeticVariant(base: RewardDecision): RewardDecision {
  return { ...base, visualVariant: 'sparkle_alt' };
}

// ── Main selection logic ────────────────────────────────────────────

export function selectReward(ctx: RewardContext, settings: RewardSettings): RewardDecision {
  if (settings.rewardIntensity === 'off') {
    return baseAckOnly();
  }

  const visual: VisualVariant = settings.rewardIntensity === 'subtle' ? 'subtle' : 'standard';
  const base: RewardDecision = {
    visualVariant: visual,
    sound: settings.sound,
    haptic: settings.haptics,
    confetti: false,
    microcopy: settings.rewardIntensity === 'standard' ? pickMicrocopy(ctx) : null,
    milestoneType: ctx.milestone,
  };

  if (settings.variability === 'none') {
    return base;
  }

  if (settings.variability === 'milestones') {
    if (ctx.milestone !== 'none') {
      if (getDailyLargeCount() < settings.largeRewardCapPerDay) {
        return withConfetti(base);
      }
    }
    return base;
  }

  // bounded_random
  if (ctx.milestone !== 'none' && getDailyLargeCount() < settings.largeRewardCapPerDay) {
    return withConfetti(base);
  }

  // Cosmetic variant with bounded probability
  const baseProb = computeBaseProb(ctx);
  const p = Math.min(Math.max(baseProb, 0.0), 0.20);
  if (_rng() < p) {
    return withCosmeticVariant(base);
  }

  return base;
}

// ── Probability based on effort/importance ──────────────────────────

function computeBaseProb(ctx: RewardContext): number {
  // Higher difficulty and impact increase chance of cosmetic variant
  const difficultyFactor = (ctx.taskDifficulty - 1) / 4; // 0 to 1
  const impactFactor = ctx.taskImpact ? (ctx.taskImpact - 1) / 4 : 0;
  return 0.05 + 0.10 * difficultyFactor + 0.05 * impactFactor;
}
