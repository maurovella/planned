import { useEffect, useState } from 'react';
import styles from './MicrocopyToast.module.css';

interface MicrocopyToastProps {
  text: string | null;
}

export function MicrocopyToast({ text }: MicrocopyToastProps) {
  const [visible, setVisible] = useState(!!text);
  const [displayText, setDisplayText] = useState<string | null>(text);

  useEffect(() => {
    if (text) {
      setDisplayText(text);
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 800);
      return () => clearTimeout(timer);
    }
    setVisible(false);
  }, [text]);

  if (!visible || !displayText) return null;

  return (
    <span className={styles.toast} data-testid="microcopy-toast" aria-hidden="true">
      {displayText}
    </span>
  );
}
