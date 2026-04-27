import { useState } from 'react';
import { Difficulty, DIFFICULTY_OPTIONS } from '@task-tracker/shared';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { TimeSelect } from '../common/TimeSelect';
import { Button } from '../common/Button';
import styles from './CompletionModal.module.css';

interface CompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (actualTime: number, actualDifficulty: Difficulty, comment: string) => void;
  onSkip: () => void;
  defaultTime: number;
  defaultDifficulty: Difficulty;
  taskTitle: string;
}

export function CompletionModal({
  isOpen,
  onClose,
  onSubmit,
  onSkip,
  defaultTime,
  defaultDifficulty,
  taskTitle
}: CompletionModalProps) {
  const [actualTime, setActualTime] = useState<number>(defaultTime);
  const [actualDifficulty, setActualDifficulty] = useState<Difficulty>(defaultDifficulty);
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(actualTime, actualDifficulty, comment.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Complete Task">
      <p className={styles.taskTitle}>{taskTitle}</p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.row}>
          <TimeSelect
            value={actualTime}
            onChange={setActualTime}
            label="Actual Time (minutes)"
          />
          <div className={styles.field}>
            <Select
              label="Actual Difficulty"
              value={actualDifficulty}
              onChange={setActualDifficulty}
              options={DIFFICULTY_OPTIONS}
            />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="completion-comment" className={styles.label}>Comment (optional)</label>
          <textarea
            id="completion-comment"
            className={styles.textarea}
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Any notes about this task..."
          />
        </div>
        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onSkip}>Skip</Button>
          <Button type="submit">Submit</Button>
        </div>
      </form>
    </Modal>
  );
}
