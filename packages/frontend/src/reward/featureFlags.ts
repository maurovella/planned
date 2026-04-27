// ── Feature Flags + A/B Experiment Hooks ────────────────────────────

import { FeatureFlagConfig, DEFAULT_FEATURE_FLAGS, EXPERIMENTS, ExperimentConfig } from './types';

// ── Feature Flags ───────────────────────────────────────────────────

let _flags: FeatureFlagConfig = { ...DEFAULT_FEATURE_FLAGS };

export function getFlags(): FeatureFlagConfig {
  return _flags;
}

export function setFlags(overrides: Partial<FeatureFlagConfig>): void {
  _flags = { ..._flags, ...overrides };
}

export function resetFlags(): void {
  _flags = { ...DEFAULT_FEATURE_FLAGS };
}

export function isEnabled(flag: keyof FeatureFlagConfig): boolean {
  return _flags[flag];
}

// ── A/B Experiment Assignment ───────────────────────────────────────

interface ExperimentAssignment {
  experimentId: string;
  variantId: string;
}

let _assignments: ExperimentAssignment[] = [];

export function getExperimentAssignments(): ExperimentAssignment[] {
  return _assignments;
}

export function assignExperiment(experimentId: string, variantId: string): void {
  const existing = _assignments.findIndex(a => a.experimentId === experimentId);
  if (existing >= 0) {
    _assignments[existing] = { experimentId, variantId };
  } else {
    _assignments.push({ experimentId, variantId });
  }
}

export function getVariant(experimentId: string): string | null {
  return _assignments.find(a => a.experimentId === experimentId)?.variantId ?? null;
}

export function getExperimentConfig(experimentId: string): ExperimentConfig | undefined {
  return EXPERIMENTS.find(e => e.id === experimentId);
}

export function resetExperiments(): void {
  _assignments = [];
}

// Exposure logging helper
export type ExposureLogger = (experimentId: string, variantId: string) => void;

let _exposureLogger: ExposureLogger = () => {};

export function setExposureLogger(logger: ExposureLogger): void {
  _exposureLogger = logger;
}

export function logExposure(experimentId: string): void {
  const variant = getVariant(experimentId);
  if (variant) {
    _exposureLogger(experimentId, variant);
  }
}

export function getAssignmentIds(): string[] {
  return _assignments.map(a => `${a.experimentId}:${a.variantId}`);
}
