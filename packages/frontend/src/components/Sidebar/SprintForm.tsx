import { useState } from 'react';
import { Button } from '../common/Button';
import styles from './SprintForm.module.css';

interface SprintFormProps {
  initialData?: { name: string; startDate: string; endDate: string };
  onSubmit: (data: { name: string; startDate: string; endDate: string }) => void;
  onCancel: () => void;
  submitLabel?: string;
}

export function SprintForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Create'
}: SprintFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [startDate, setStartDate] = useState(initialData?.startDate || '');
  const [endDate, setEndDate] = useState(initialData?.endDate || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName && startDate && endDate) {
      onSubmit({ name: trimmedName, startDate, endDate });
    }
  };

  const isValid = name.trim() && startDate && endDate && endDate >= startDate;

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="sprint-name" className={styles.label}>Name</label>
        <input
          id="sprint-name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Sprint name"
          className={styles.input}
          autoFocus
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="sprint-start" className={styles.label}>Start Date</label>
          <input
            id="sprint-start"
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="sprint-end" className={styles.label}>End Date</label>
          <input
            id="sprint-end"
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className={styles.input}
          />
        </div>
      </div>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!isValid}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
