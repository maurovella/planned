// ── Reward System Types ──────────────────────────────────────────────

// User-configurable settings
export type RewardIntensity = 'off' | 'subtle' | 'standard';
export type VariabilityMode = 'none' | 'milestones' | 'bounded_random';

export interface RewardSettings {
  rewardIntensity: RewardIntensity;
  sound: boolean;
  haptics: boolean;
  variability: VariabilityMode;
  largeRewardCapPerDay: number;
  reduceMotion: boolean; // in-app override (supplements OS)
}

export const DEFAULT_REWARD_SETTINGS: RewardSettings = {
  rewardIntensity: 'standard',
  sound: false,
  haptics: true,
  variability: 'milestones',
  largeRewardCapPerDay: 3,
  reduceMotion: false,
};

// ── Reward Context (built from task + environment) ──────────────────

export type MilestoneType =
  | 'none'
  | 'every_n_tasks'      // every N completions (default 5)
  | 'sprint_goal_hit'    // all sprint tasks done
  | 'today_cleared'      // all tasks for today done
  | 'list_cleared';      // current visible list cleared

export interface RewardContext {
  taskId: string;
  projectId: string;
  sprintId: string | null;
  taskDifficulty: number;
  taskImpact: number | null;
  completionCountToday: number;
  totalIncompleteInList: number;  // before this completion
  totalInSprint: number;
  completedInSprint: number;
  milestone: MilestoneType;
  timestamp: number;
}

// ── Reward Decision (output of engine) ──────────────────────────────

export type VisualVariant = 'none' | 'subtle' | 'standard' | 'sparkle_alt';

export interface RewardDecision {
  visualVariant: VisualVariant;
  sound: boolean;
  haptic: boolean;
  confetti: boolean;
  microcopy: string | null;
  milestoneType: MilestoneType;
}

// ── Timing Constants ────────────────────────────────────────────────

export const TIMING = {
  IMMEDIATE_FEEDBACK_MAX: 100,
  CHECKMARK_START: 80,
  CHECKMARK_END: 180,
  SPARKLE_START: 150,
  SPARKLE_END: 450,
  TOTAL_BUDGET: 900,
} as const;

// ── Telemetry ───────────────────────────────────────────────────────

export interface TelemetryEvent {
  event: TelemetryEventName;
  timestamp: number;
  payload: Record<string, string | number | boolean | null>;
}

export type TelemetryEventName =
  | 'task_complete_clicked'
  | 'task_complete_synced'
  | 'task_complete_sync_failed'
  | 'reward_shown'
  | 'settings_changed'
  | 'next_action_clicked';

// ── Feature Flags ───────────────────────────────────────────────────

export interface FeatureFlagConfig {
  completeMicrointeractionV1: boolean;
  milestoneConfetti: boolean;
  multisensoryStack: boolean;
  goalGradientFraming: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlagConfig = {
  completeMicrointeractionV1: true,
  milestoneConfetti: true,
  multisensoryStack: true,
  goalGradientFraming: true,
};

// ── A/B Experiment ──────────────────────────────────────────────────

export interface ExperimentVariant {
  id: string;
  name: string;
}

export interface ExperimentConfig {
  id: string;
  name: string;
  variants: ExperimentVariant[];
}

export const EXPERIMENTS: ExperimentConfig[] = [
  {
    id: 'multisensory_stack',
    name: 'Multisensory Stack',
    variants: [
      { id: 'visual_only', name: 'Visual only' },
      { id: 'visual_haptic', name: 'Visual + Haptic' },
      { id: 'visual_sound', name: 'Visual + Sound' },
      { id: 'visual_haptic_sound', name: 'Visual + Haptic + Sound' },
    ],
  },
  {
    id: 'confetti_mode',
    name: 'Confetti Mode',
    variants: [
      { id: 'none', name: 'No confetti' },
      { id: 'always', name: 'Always confetti' },
      { id: 'milestone_only', name: 'Milestone only' },
    ],
  },
  {
    id: 'goal_gradient',
    name: 'Goal Gradient Framing',
    variants: [
      { id: 'generic', name: 'Generic progress' },
      { id: 'distance_to_milestone', name: 'Distance to milestone + endowed progress' },
    ],
  },
];

// ── Microcopy ───────────────────────────────────────────────────────

export const MICROCOPY_STANDARD: string[] = [
  'Done!',
  'Checked off.',
  'One down.',
  'Nice work.',
  'Completed.',
];

export const MICROCOPY_MILESTONE: string[] = [
  'Milestone hit!',
  'Sprint complete!',
  'All clear!',
  'Streak!',
  'List cleared!',
];

// ── Sync State ──────────────────────────────────────────────────────

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'error';

export interface OptimisticTask {
  taskId: string;
  syncStatus: SyncStatus;
  error?: string;
}
