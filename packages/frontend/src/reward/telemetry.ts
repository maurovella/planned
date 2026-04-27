// ── Privacy-Safe Telemetry ──────────────────────────────────────────
// No task content (titles/notes) in analytics — only opaque IDs and coarse counters.

import { TelemetryEvent, RewardContext, RewardDecision, RewardSettings } from './types';

// ── Bucketing helpers (coarse counters for privacy) ─────────────────

function bucketCount(n: number): string {
  if (n <= 0) return '0';
  if (n <= 3) return '1-3';
  if (n <= 10) return '4-10';
  if (n <= 25) return '11-25';
  return '25+';
}

function bucketPercent(pct: number): string {
  if (pct <= 0) return '0';
  if (pct <= 25) return '1-25';
  if (pct <= 50) return '26-50';
  if (pct <= 75) return '51-75';
  if (pct < 100) return '76-99';
  return '100';
}

// ── Event builder ───────────────────────────────────────────────────

export function buildCompletionEvent(
  ctx: RewardContext,
  settings: RewardSettings,
  experimentAssignmentIds: string[] = []
): TelemetryEvent {
  const sprintPct = ctx.totalInSprint > 0
    ? Math.round((ctx.completedInSprint / ctx.totalInSprint) * 100)
    : 0;

  return {
    event: 'task_complete_clicked',
    timestamp: ctx.timestamp,
    payload: {
      taskId: ctx.taskId,
      projectId: ctx.projectId,
      reduceMotionOn: settings.reduceMotion,
      soundOn: settings.sound,
      hapticsOn: settings.haptics,
      rewardIntensity: settings.rewardIntensity,
      variabilityMode: settings.variability,
      milestoneType: ctx.milestone,
      completionCountToday: bucketCount(ctx.completionCountToday),
      sprintProgressPct: bucketPercent(sprintPct),
      experimentAssignmentIds: experimentAssignmentIds.join(','),
    },
  };
}

export function buildRewardShownEvent(
  ctx: RewardContext,
  decision: RewardDecision
): TelemetryEvent {
  return {
    event: 'reward_shown',
    timestamp: Date.now(),
    payload: {
      taskId: ctx.taskId,
      projectId: ctx.projectId,
      rewardVariantId: decision.visualVariant,
      confetti: decision.confetti,
      milestoneType: decision.milestoneType,
      sound: decision.sound,
      haptic: decision.haptic,
    },
  };
}

export function buildSyncEvent(
  eventName: 'task_complete_synced' | 'task_complete_sync_failed',
  taskId: string,
  projectId: string
): TelemetryEvent {
  return {
    event: eventName,
    timestamp: Date.now(),
    payload: { taskId, projectId },
  };
}

export function buildSettingsChangedEvent(
  settings: RewardSettings
): TelemetryEvent {
  return {
    event: 'settings_changed',
    timestamp: Date.now(),
    payload: {
      rewardIntensity: settings.rewardIntensity,
      variabilityMode: settings.variability,
      soundOn: settings.sound,
      hapticsOn: settings.haptics,
      reduceMotionOn: settings.reduceMotion,
      largeRewardCap: settings.largeRewardCapPerDay,
    },
  };
}

export function buildNextActionEvent(taskId: string, projectId: string): TelemetryEvent {
  return {
    event: 'next_action_clicked',
    timestamp: Date.now(),
    payload: { taskId, projectId },
  };
}

// ── Emitter (pluggable sink) ────────────────────────────────────────

export type TelemetrySink = (event: TelemetryEvent) => void;

let _sink: TelemetrySink = () => {};

export function setTelemetrySink(sink: TelemetrySink): void {
  _sink = sink;
}

export function emitTelemetry(event: TelemetryEvent): void {
  _sink(event);
}

// For tests
export function _getLastSink(): TelemetrySink {
  return _sink;
}
