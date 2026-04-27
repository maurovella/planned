import { RewardSettings, RewardIntensity, VariabilityMode } from '../../reward/types';
import styles from './RewardSettingsPanel.module.css';

interface RewardSettingsPanelProps {
  settings: RewardSettings;
  onChange: (settings: RewardSettings) => void;
}

export function RewardSettingsPanel({ settings, onChange }: RewardSettingsPanelProps) {
  const set = <K extends keyof RewardSettings>(key: K, value: RewardSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className={styles.panel} data-testid="reward-settings-panel">
      <div className={styles.group}>
        <span className={styles.groupLabel}>Celebration Intensity</span>
        <select
          className={styles.select}
          value={settings.rewardIntensity}
          onChange={e => set('rewardIntensity', e.target.value as RewardIntensity)}
          aria-label="Celebration intensity"
        >
          <option value="off">Off</option>
          <option value="subtle">Subtle</option>
          <option value="standard">Standard</option>
        </select>
        <p className={styles.hint}>
          {settings.rewardIntensity === 'off' && 'No animations or celebrations.'}
          {settings.rewardIntensity === 'subtle' && 'Minimal animation, no microcopy.'}
          {settings.rewardIntensity === 'standard' && 'Animations with encouraging microcopy.'}
        </p>
      </div>

      <div className={styles.group}>
        <span className={styles.groupLabel}>Feedback Channels</span>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Sound</span>
          <button
            className={`${styles.toggle} ${settings.sound ? styles.active : ''}`}
            onClick={() => set('sound', !settings.sound)}
            role="switch"
            aria-checked={settings.sound}
            aria-label="Sound on completion"
          >
            <span className={styles.toggleKnob} />
          </button>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Haptics</span>
          <button
            className={`${styles.toggle} ${settings.haptics ? styles.active : ''}`}
            onClick={() => set('haptics', !settings.haptics)}
            role="switch"
            aria-checked={settings.haptics}
            aria-label="Haptic feedback"
          >
            <span className={styles.toggleKnob} />
          </button>
        </div>
      </div>

      <div className={styles.group}>
        <span className={styles.groupLabel}>Reward Variability</span>
        <select
          className={styles.select}
          value={settings.variability}
          onChange={e => set('variability', e.target.value as VariabilityMode)}
          aria-label="Reward variability"
        >
          <option value="none">None (consistent)</option>
          <option value="milestones">Milestones only</option>
          <option value="bounded_random">Bounded random</option>
        </select>
      </div>

      <div className={styles.group}>
        <span className={styles.groupLabel}>Accessibility</span>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Reduce motion (app)</span>
          <button
            className={`${styles.toggle} ${settings.reduceMotion ? styles.active : ''}`}
            onClick={() => set('reduceMotion', !settings.reduceMotion)}
            role="switch"
            aria-checked={settings.reduceMotion}
            aria-label="Reduce motion override"
          >
            <span className={styles.toggleKnob} />
          </button>
        </div>
        <p className={styles.hint}>Supplements OS-level reduced motion preference.</p>
      </div>
    </div>
  );
}
