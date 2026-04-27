import styles from './ProgressPulse.module.css';

interface ProgressPulseProps {
  completed: number;
  total: number;
  goalGradient: boolean; // show "N to go" framing
}

export function ProgressPulse({ completed, total, goalGradient }: ProgressPulseProps) {
  if (total === 0) return null;

  const pct = Math.round((completed / total) * 100);
  const remaining = total - completed;

  const label = goalGradient
    ? remaining === 0
      ? 'All done!'
      : `${remaining} to go`
    : `${completed}/${total}`;

  return (
    <div className={styles.container} data-testid="progress-pulse" role="status">
      <div className={styles.bar}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
