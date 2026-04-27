import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { RewardSettings, DEFAULT_REWARD_SETTINGS } from './types';
import { buildSettingsChangedEvent, emitTelemetry } from './telemetry';

const STORAGE_KEY = 'reward_settings';

function loadSettings(): RewardSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_REWARD_SETTINGS, ...parsed, rewardIntensity: 'standard', reduceMotion: false };
    }
  } catch { /* ignore */ }
  return { ...DEFAULT_REWARD_SETTINGS, rewardIntensity: 'standard', reduceMotion: false };
}

function saveSettings(settings: RewardSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch { /* ignore */ }
}

interface RewardSettingsContextValue {
  settings: RewardSettings;
  updateSettings: (settings: RewardSettings) => void;
  effectiveReduceMotion: boolean; // combined OS + in-app
}

const RewardSettingsContext = createContext<RewardSettingsContextValue>({
  settings: DEFAULT_REWARD_SETTINGS,
  updateSettings: () => {},
  effectiveReduceMotion: false,
});

export function RewardSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<RewardSettings>(loadSettings);
  const updateSettings = useCallback((next: RewardSettings) => {
    setSettings(next);
    saveSettings(next);
    emitTelemetry(buildSettingsChangedEvent(next));
  }, []);

  const effectiveReduceMotion = false;

  return (
    <RewardSettingsContext.Provider value={{ settings, updateSettings, effectiveReduceMotion }}>
      {children}
    </RewardSettingsContext.Provider>
  );
}

export function useRewardSettings(): RewardSettingsContextValue {
  return useContext(RewardSettingsContext);
}
