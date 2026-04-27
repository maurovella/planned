import { useState } from 'react';
import styles from './NextActionSuggestion.module.css';

interface NextActionSuggestionProps {
  nextTaskTitle: string | null;
  onFocusNext: () => void;
  onDismiss: () => void;
}

export function NextActionSuggestion({ nextTaskTitle, onFocusNext, onDismiss }: NextActionSuggestionProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!nextTaskTitle || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss();
  };

  return (
    <div className={styles.container} data-testid="next-action-suggestion" role="status">
      <span>Up next: {nextTaskTitle}</span>
      <button className={styles.focusButton} onClick={onFocusNext}>
        Focus next
      </button>
      <button
        className={styles.dismissButton}
        onClick={handleDismiss}
        aria-label="Dismiss suggestion"
      >
        &times;
      </button>
    </div>
  );
}
