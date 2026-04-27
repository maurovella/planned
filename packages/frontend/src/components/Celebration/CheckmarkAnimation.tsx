import styles from './CheckmarkAnimation.module.css';

interface CheckmarkAnimationProps {
  animate: boolean;
  reduceMotion: boolean;
}

export function CheckmarkAnimation({ animate }: CheckmarkAnimationProps) {
  return (
    <span
      className={`${styles.checkmarkContainer} ${animate ? styles.animateCombo : ''}`}
      data-testid="checkmark-animation"
    >
      <svg className={styles.checkmarkSvg} viewBox="0 0 12 12">
        <polyline
          className={animate ? styles.checkPath : ''}
          points="2 6 5 9 10 3"
          style={!animate ? { strokeDashoffset: 0 } : undefined}
        />
      </svg>
      {animate && <div className={styles.ringPulse} />}
    </span>
  );
}
