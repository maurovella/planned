import styles from './StatCard.module.css';

interface StatCardProps {
  label: string;
  value: string | number;
  children?: React.ReactNode;
}

export function StatCard({ label, value, children }: StatCardProps) {
  return (
    <div className={styles.card}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      {children && <div className={styles.viz}>{children}</div>}
    </div>
  );
}
