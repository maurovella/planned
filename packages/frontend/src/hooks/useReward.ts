import { useCallback, useRef } from 'react';
import { Task } from '@task-tracker/shared';
import { useRewardSettings } from '../reward/RewardSettingsContext';
import {
  RewardContext,
  RewardDecision,
  SyncStatus,
  TIMING,
} from '../reward/types';
import { selectReward, detectMilestone } from '../reward/RewardEngine';
import { isEnabled, getAssignmentIds } from '../reward/featureFlags';
import { playCompletionSound } from '../reward/sound';
import { triggerHaptic } from '../reward/haptics';
import { announce } from '../reward/accessibility';
import {
  emitTelemetry,
  buildCompletionEvent,
  buildRewardShownEvent,
  buildSyncEvent,
} from '../reward/telemetry';

interface CompletionResult {
  decision: RewardDecision;
  context: RewardContext;
}

interface UseRewardReturn {
  /** Build context + select reward. Does NOT trigger side effects yet. */
  prepareCompletion: (task: Task, allTasks: Task[], sprintId: string | null) => CompletionResult;
  /** Execute the full microcelebration stack (sound, haptic, announce, telemetry). */
  executeReward: (result: CompletionResult) => void;
  /** Emit sync telemetry. */
  reportSync: (taskId: string, projectId: string, status: SyncStatus, error?: string) => void;
}

// Simple daily counter stored in memory (resets on reload, which is fine)
let _completionCountToday = 0;
let _completionDateKey = '';

function getAndIncrementDailyCount(): number {
  const today = new Date().toISOString().slice(0, 10);
  if (_completionDateKey !== today) {
    _completionDateKey = today;
    _completionCountToday = 0;
  }
  _completionCountToday++;
  return _completionCountToday;
}

export function useReward(): UseRewardReturn {
  const { settings } = useRewardSettings();
  const lastRewardTime = useRef(0);

  const prepareCompletion = useCallback((task: Task, allTasks: Task[], sprintId: string | null): CompletionResult => {
    if (!isEnabled('completeMicrointeractionV1')) {
      return {
        decision: { visualVariant: 'none', sound: false, haptic: false, confetti: false, microcopy: null, milestoneType: 'none' },
        context: { taskId: task.id, projectId: task.projectId, sprintId, taskDifficulty: task.difficulty, taskImpact: task.impact ?? null, completionCountToday: 0, totalIncompleteInList: 0, totalInSprint: 0, completedInSprint: 0, milestone: 'none', timestamp: Date.now() },
      };
    }

    const count = getAndIncrementDailyCount();
    const incompleteTasks = allTasks.filter(t => !t.completed && t.id !== task.id);
    const totalIncomplete = incompleteTasks.length + 1; // including this one (before completion)
    const sprintTasks = sprintId ? allTasks.filter(t => t.sprintId === sprintId) : [];
    const completedInSprint = sprintTasks.filter(t => t.completed || t.id === task.id).length;

    const partialCtx = {
      taskId: task.id,
      projectId: task.projectId,
      sprintId,
      taskDifficulty: task.difficulty,
      taskImpact: task.impact ?? null,
      completionCountToday: count,
      totalIncompleteInList: totalIncomplete,
      totalInSprint: sprintTasks.length,
      completedInSprint: completedInSprint - 1, // before this completion
      timestamp: Date.now(),
    };

    const milestone = detectMilestone(partialCtx);
    const ctx: RewardContext = { ...partialCtx, milestone };
    const decision = selectReward(ctx, settings);

    // Override confetti if feature flag disabled
    if (!isEnabled('milestoneConfetti') && decision.confetti) {
      decision.confetti = false;
    }

    // Override multisensory if flag disabled
    if (!isEnabled('multisensoryStack')) {
      decision.sound = false;
      decision.haptic = false;
    }

    return { decision, context: ctx };
  }, [settings]);

  const executeReward = useCallback((result: CompletionResult) => {
    const { decision, context } = result;
    const now = Date.now();

    // Emit telemetry
    emitTelemetry(buildCompletionEvent(context, settings, getAssignmentIds()));

    // Guard against rapid double-fires
    if (now - lastRewardTime.current < TIMING.TOTAL_BUDGET) return;
    lastRewardTime.current = now;

    // Sound — scheduled at sparkle-start window
    if (decision.sound) {
      setTimeout(() => {
        playCompletionSound(decision.confetti ? 'milestone' : 'complete');
      }, TIMING.SPARKLE_START);
    }

    // Haptic — immediate
    if (decision.haptic) {
      triggerHaptic(decision.confetti ? 'milestone' : 'complete');
    }

    // Screen reader announcement
    const progressMsg = context.totalIncompleteInList <= 1
      ? 'All tasks complete!'
      : `${context.totalIncompleteInList - 1} tasks remaining`;
    const milestoneMsg = context.milestone !== 'none' ? ` Milestone: ${context.milestone.replace(/_/g, ' ')}.` : '';
    announce(`Task completed. ${progressMsg}.${milestoneMsg}`);

    // Telemetry for reward shown
    emitTelemetry(buildRewardShownEvent(context, decision));
  }, [settings]);

  const reportSync = useCallback((taskId: string, projectId: string, status: SyncStatus, _error?: string) => {
    if (status === 'synced') {
      emitTelemetry(buildSyncEvent('task_complete_synced', taskId, projectId));
    } else if (status === 'error') {
      emitTelemetry(buildSyncEvent('task_complete_sync_failed', taskId, projectId));
    }
  }, []);

  return { prepareCompletion, executeReward, reportSync };
}
