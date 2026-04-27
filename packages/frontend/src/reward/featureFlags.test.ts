import {
  getFlags,
  setFlags,
  resetFlags,
  isEnabled,
  assignExperiment,
  getVariant,
  getExperimentAssignments,
  getAssignmentIds,
  resetExperiments,
  logExposure,
  setExposureLogger,
  getExperimentConfig,
} from './featureFlags';
// DEFAULT_FEATURE_FLAGS imported by the module under test

describe('featureFlags', () => {
  beforeEach(() => {
    resetFlags();
    resetExperiments();
  });

  describe('flags', () => {
    it('should have correct defaults', () => {
      const flags = getFlags();
      expect(flags.completeMicrointeractionV1).toBe(true);
      expect(flags.milestoneConfetti).toBe(true);
      expect(flags.multisensoryStack).toBe(true);
      expect(flags.goalGradientFraming).toBe(true);
    });

    it('should allow overriding individual flags', () => {
      setFlags({ milestoneConfetti: false });
      expect(isEnabled('milestoneConfetti')).toBe(false);
      expect(isEnabled('completeMicrointeractionV1')).toBe(true);
    });

    it('should reset to defaults', () => {
      setFlags({ milestoneConfetti: false, goalGradientFraming: false });
      resetFlags();
      expect(isEnabled('milestoneConfetti')).toBe(true);
      expect(isEnabled('goalGradientFraming')).toBe(true);
    });

    it('isEnabled should return flag value', () => {
      setFlags({ completeMicrointeractionV1: false });
      expect(isEnabled('completeMicrointeractionV1')).toBe(false);

      setFlags({ completeMicrointeractionV1: true });
      expect(isEnabled('completeMicrointeractionV1')).toBe(true);
    });
  });

  describe('experiments', () => {
    it('should assign and retrieve variant', () => {
      assignExperiment('multisensory_stack', 'visual_haptic');
      expect(getVariant('multisensory_stack')).toBe('visual_haptic');
    });

    it('should return null for unassigned experiment', () => {
      expect(getVariant('nonexistent')).toBeNull();
    });

    it('should overwrite existing assignment', () => {
      assignExperiment('multisensory_stack', 'visual_only');
      assignExperiment('multisensory_stack', 'visual_haptic_sound');
      expect(getVariant('multisensory_stack')).toBe('visual_haptic_sound');
    });

    it('should track multiple experiments', () => {
      assignExperiment('multisensory_stack', 'visual_only');
      assignExperiment('confetti_mode', 'milestone_only');
      expect(getExperimentAssignments()).toHaveLength(2);
    });

    it('should build assignment ID strings', () => {
      assignExperiment('multisensory_stack', 'visual_only');
      assignExperiment('confetti_mode', 'none');
      expect(getAssignmentIds()).toEqual([
        'multisensory_stack:visual_only',
        'confetti_mode:none',
      ]);
    });

    it('should reset experiments', () => {
      assignExperiment('multisensory_stack', 'visual_only');
      resetExperiments();
      expect(getExperimentAssignments()).toHaveLength(0);
      expect(getVariant('multisensory_stack')).toBeNull();
    });
  });

  describe('exposure logging', () => {
    it('should call exposure logger when variant is assigned', () => {
      const logger = jest.fn();
      setExposureLogger(logger);
      assignExperiment('multisensory_stack', 'visual_haptic');

      logExposure('multisensory_stack');
      expect(logger).toHaveBeenCalledWith('multisensory_stack', 'visual_haptic');

      setExposureLogger(() => {});
    });

    it('should not call logger for unassigned experiment', () => {
      const logger = jest.fn();
      setExposureLogger(logger);

      logExposure('nonexistent');
      expect(logger).not.toHaveBeenCalled();

      setExposureLogger(() => {});
    });
  });

  describe('experiment config', () => {
    it('should return config for known experiment', () => {
      const config = getExperimentConfig('multisensory_stack');
      expect(config).toBeDefined();
      expect(config!.variants).toHaveLength(4);
    });

    it('should return undefined for unknown experiment', () => {
      expect(getExperimentConfig('nonexistent')).toBeUndefined();
    });
  });
});
