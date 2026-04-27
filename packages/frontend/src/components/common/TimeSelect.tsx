import { useState } from 'react';
import { TIME_OPTIONS } from '@task-tracker/shared';
import styles from './TimeSelect.module.css';

const CUSTOM_SENTINEL = -1;

const selectOptions = [
  ...TIME_OPTIONS,
  { value: CUSTOM_SENTINEL, label: 'Custom...' }
];

interface TimeSelectProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  id?: string;
}

export function TimeSelect({ value, onChange, label, id }: TimeSelectProps) {
  const isPreset = TIME_OPTIONS.some(o => o.value === value);
  const [showCustom, setShowCustom] = useState(!isPreset);
  const selectId = id || `select-${label?.toLowerCase().replace(/\s+/g, '-')}`;

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const num = Number(e.target.value);
    if (num === CUSTOM_SENTINEL) {
      setShowCustom(true);
    } else {
      setShowCustom(false);
      onChange(num);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Math.max(1, Number(e.target.value) || 1);
    onChange(num);
  };

  const handleBackToPresets = () => {
    setShowCustom(false);
    // Snap to nearest preset
    const nearest = TIME_OPTIONS.reduce((prev, curr) =>
      Math.abs(curr.value - value) < Math.abs(prev.value - value) ? curr : prev
    );
    onChange(nearest.value);
  };

  if (showCustom) {
    return (
      <div className={styles.container}>
        {label && <label htmlFor={selectId} className={styles.label}>{label}</label>}
        <div className={styles.inputRow}>
          <input
            id={selectId}
            type="number"
            min={1}
            className={styles.input}
            value={value}
            onChange={handleInputChange}
            placeholder="Minutes"
          />
          <button type="button" className={styles.backLink} onClick={handleBackToPresets}>
            Presets
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {label && <label htmlFor={selectId} className={styles.label}>{label}</label>}
      <select
        id={selectId}
        value={value}
        onChange={handleSelectChange}
        className={styles.input}
        style={{ cursor: 'pointer' }}
      >
        {selectOptions.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
