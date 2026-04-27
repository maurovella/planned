import { useEffect, useState } from 'react';
import { VisualVariant } from '../../reward/types';
import styles from './MicroCelebration.module.css';

interface MicroCelebrationProps {
  active: boolean;
  variant: VisualVariant;
  reduceMotion: boolean;
}

export function MicroCelebration({ active, variant }: MicroCelebrationProps) {
  // Start showing immediately when active (no useEffect delay)
  const [show, setShow] = useState(active);

  useEffect(() => {
    if (active) {
      setShow(true);
      const timer = setTimeout(() => setShow(false), 700);
      return () => clearTimeout(timer);
    }
    setShow(false);
  }, [active]);

  if (!show || variant === 'none') return null;

  const isAlt = variant === 'sparkle_alt';

  return (
    <div
      className={`${styles.sparkleContainer} ${isAlt ? styles.variantAlt : ''}`}
      data-testid="micro-celebration"
    >
      <span className={styles.particle} />
      <span className={styles.particle} />
      <span className={styles.particle} />
      <span className={styles.particle} />
      <span className={styles.particle} />
      <span className={styles.particle} />
      <span className={styles.particle} />
      <span className={styles.particle} />
    </div>
  );
}
