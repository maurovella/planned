import { useEffect, useState, useMemo } from 'react';
import styles from './ConfettiEffect.module.css';

interface ConfettiEffectProps {
  active: boolean;
  reduceMotion: boolean;
  particleCount?: number;
}

// Earthy/warm palette matching the app theme — enriched with pinks, purples, bright golds
const CONFETTI_COLORS = [
  '#d5ccab', // text-primary
  '#a3a289', // accent
  '#c9a255', // warning
  '#c6844e', // warm
  '#878568', // muted
  '#b8b49a', // light
  '#d4837c', // warm pink
  '#9b8ec4', // muted purple
  '#d4b85c', // bright gold
];

interface Particle {
  id: number;
  left: string;
  color: string;
  delay: string;
  duration: string;
  size: string;
  drift: string;
}

export function ConfettiEffect({ active, particleCount = 24 }: ConfettiEffectProps) {
  const [show, setShow] = useState(false);

  const particles: Particle[] = useMemo(() => {
    if (!active) return [];
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: `${Math.random() * 400}ms`,
      duration: `${1200 + Math.random() * 600}ms`,
      size: `${6 + Math.random() * 6}px`,
      drift: `${(Math.random() - 0.5) * 80}px`,
    }));
  }, [active, particleCount]);

  useEffect(() => {
    if (active) {
      setShow(true);
      const timer = setTimeout(() => setShow(false), 2200);
      return () => clearTimeout(timer);
    }
    setShow(false);
  }, [active]);

  if (!show) return null;

  return (
    <div className={styles.confettiOverlay} data-testid="confetti-effect" aria-hidden="true">
      {particles.map(p => (
        <span
          key={p.id}
          className={styles.confettiPiece}
          style={{
            left: p.left,
            background: p.color,
            animationDelay: p.delay,
            ['--fall-duration' as string]: p.duration,
            ['--delay' as string]: p.delay,
            ['--drift' as string]: p.drift,
            width: p.size,
            height: p.size,
          }}
        />
      ))}
    </div>
  );
}
