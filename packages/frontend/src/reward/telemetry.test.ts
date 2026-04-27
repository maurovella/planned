import {
  buildCompletionEvent,
  buildRewardShownEvent,
  buildSyncEvent,
  buildSettingsChangedEvent,
  buildNextActionEvent,
  emitTelemetry,
  setTelemetrySink,
} from './telemetry';
import { RewardContext, RewardDecision, RewardSettings, DEFAULT_REWARD_SETTINGS, TelemetryEvent } from './types';

function makeCtx(overrides: Partial<RewardContext> = {}): RewardContext {
  return {
    taskId: 'task-123',
    projectId: 'proj-456',
    sprintId: 'sprint-1',
    taskDifficulty: 3,
    taskImpact: 4,
    completionCountToday: 7,
    totalIncompleteInList: 3,
    totalInSprint: 10,
    completedInSprint: 7,
    milestone: 'every_n_tasks',
    timestamp: 1700000000000,
    ...overrides,
  };
}

describe('telemetry', () => {
  describe('privacy: no task content in events', () => {
    it('should only include task IDs and coarse counters, never titles or notes', () => {
      const ctx = makeCtx();
      const settings = { ...DEFAULT_REWARD_SETTINGS };
      const event = buildCompletionEvent(ctx, settings, ['exp1:variant_a']);

      // Payload should contain IDs
      expect(event.payload.taskId).toBe('task-123');
      expect(event.payload.projectId).toBe('proj-456');

      // Counters should be bucketed (strings, not raw numbers)
      expect(event.payload.completionCountToday).toBe('4-10');
      // 7/10 = 70% → bucket '51-75'
      expect(event.payload.sprintProgressPct).toBe('51-75');

      // No task title, description, or content
      const payloadStr = JSON.stringify(event.payload);
      expect(payloadStr).not.toContain('Test Task');
      expect(payloadStr).not.toContain('description');
    });

    it('should bucket completion count correctly', () => {
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 0 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('0');
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 1 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('1-3');
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 3 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('1-3');
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 4 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('4-10');
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 10 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('4-10');
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 11 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('11-25');
      expect(buildCompletionEvent(makeCtx({ completionCountToday: 30 }), DEFAULT_REWARD_SETTINGS).payload.completionCountToday).toBe('25+');
    });

    it('should bucket sprint progress percentage correctly', () => {
      // 0/10 = 0%
      expect(buildCompletionEvent(makeCtx({ completedInSprint: 0, totalInSprint: 10 }), DEFAULT_REWARD_SETTINGS).payload.sprintProgressPct).toBe('0');
      // 1/10 = 10%
      expect(buildCompletionEvent(makeCtx({ completedInSprint: 1, totalInSprint: 10 }), DEFAULT_REWARD_SETTINGS).payload.sprintProgressPct).toBe('1-25');
      // 5/10 = 50%
      expect(buildCompletionEvent(makeCtx({ completedInSprint: 5, totalInSprint: 10 }), DEFAULT_REWARD_SETTINGS).payload.sprintProgressPct).toBe('26-50');
      // 10/10 = 100%
      expect(buildCompletionEvent(makeCtx({ completedInSprint: 10, totalInSprint: 10 }), DEFAULT_REWARD_SETTINGS).payload.sprintProgressPct).toBe('100');
    });
  });

  describe('buildCompletionEvent', () => {
    it('should include settings flags', () => {
      const settings: RewardSettings = {
        ...DEFAULT_REWARD_SETTINGS,
        sound: true,
        haptics: false,
        reduceMotion: true,
      };
      const event = buildCompletionEvent(makeCtx(), settings);
      expect(event.payload.soundOn).toBe(true);
      expect(event.payload.hapticsOn).toBe(false);
      expect(event.payload.reduceMotionOn).toBe(true);
    });

    it('should include experiment assignment IDs', () => {
      const event = buildCompletionEvent(makeCtx(), DEFAULT_REWARD_SETTINGS, ['exp1:a', 'exp2:b']);
      expect(event.payload.experimentAssignmentIds).toBe('exp1:a,exp2:b');
    });
  });

  describe('buildRewardShownEvent', () => {
    it('should include decision fields', () => {
      const decision: RewardDecision = {
        visualVariant: 'sparkle_alt',
        sound: true,
        haptic: true,
        confetti: true,
        microcopy: 'Nice work.',
        milestoneType: 'sprint_goal_hit',
      };
      const event = buildRewardShownEvent(makeCtx(), decision);
      expect(event.event).toBe('reward_shown');
      expect(event.payload.rewardVariantId).toBe('sparkle_alt');
      expect(event.payload.confetti).toBe(true);
      expect(event.payload.milestoneType).toBe('sprint_goal_hit');
      // Should NOT include microcopy text (privacy)
      expect(event.payload).not.toHaveProperty('microcopy');
    });
  });

  describe('buildSyncEvent', () => {
    it('should create synced event', () => {
      const event = buildSyncEvent('task_complete_synced', 'task-1', 'proj-1');
      expect(event.event).toBe('task_complete_synced');
      expect(event.payload.taskId).toBe('task-1');
    });

    it('should create sync_failed event', () => {
      const event = buildSyncEvent('task_complete_sync_failed', 'task-1', 'proj-1');
      expect(event.event).toBe('task_complete_sync_failed');
    });
  });

  describe('buildSettingsChangedEvent', () => {
    it('should include all settings', () => {
      const event = buildSettingsChangedEvent(DEFAULT_REWARD_SETTINGS);
      expect(event.event).toBe('settings_changed');
      expect(event.payload.rewardIntensity).toBe('standard');
      expect(event.payload.soundOn).toBe(false);
      expect(event.payload.hapticsOn).toBe(true);
      expect(event.payload.largeRewardCap).toBe(3);
    });
  });

  describe('buildNextActionEvent', () => {
    it('should include task and project IDs', () => {
      const event = buildNextActionEvent('task-1', 'proj-1');
      expect(event.event).toBe('next_action_clicked');
      expect(event.payload.taskId).toBe('task-1');
      expect(event.payload.projectId).toBe('proj-1');
    });
  });

  describe('emitTelemetry', () => {
    it('should send event to configured sink', () => {
      const sink = jest.fn();
      setTelemetrySink(sink);

      const event: TelemetryEvent = {
        event: 'task_complete_clicked',
        timestamp: Date.now(),
        payload: { taskId: 'x', projectId: 'y' },
      };
      emitTelemetry(event);

      expect(sink).toHaveBeenCalledWith(event);

      // Clean up
      setTelemetrySink(() => {});
    });
  });
});
