import { useState } from 'react';
import { Difficulty, Impact, Sprint, DIFFICULTY_OPTIONS, IMPACT_OPTIONS } from '@task-tracker/shared';
import { Button } from '../common/Button';
import { Select } from '../common/Select';
import { TimeSelect } from '../common/TimeSelect';
import styles from './TaskForm.module.css';

interface TaskFormData {
  title: string;
  description: string;
  timeNeeded: number;
  difficulty: Difficulty;
  impact?: Impact;
  sprintId?: string | null;
  actualTime?: number | null;
  actualDifficulty?: Difficulty | null;
  completionComment?: string | null;
}

interface TaskFormProps {
  initialData?: Partial<TaskFormData>;
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
  submitLabel?: string;
  sprintId?: string | null;
  sprints?: Sprint[];
  showCompletionFields?: boolean;
}

export function TaskForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Create',
  sprintId: defaultSprintId,
  sprints,
  showCompletionFields = false
}: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [timeNeeded, setTimeNeeded] = useState<number>(initialData?.timeNeeded || 30);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialData?.difficulty || 3);
  const [impact, setImpact] = useState<string>(initialData?.impact?.toString() || '');
  const [selectedSprintId, setSelectedSprintId] = useState<string>(
    initialData?.sprintId || defaultSprintId || ''
  );
  const [actualTime, setActualTime] = useState<number>(initialData?.actualTime ?? initialData?.timeNeeded ?? 30);
  const [actualDifficulty, setActualDifficulty] = useState<Difficulty>(initialData?.actualDifficulty ?? initialData?.difficulty ?? 3);
  const [completionComment, setCompletionComment] = useState(initialData?.completionComment || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (trimmedTitle) {
      onSubmit({
        title: trimmedTitle,
        description: description.trim(),
        timeNeeded,
        difficulty,
        impact: impact ? (Number(impact) as Impact) : undefined,
        sprintId: selectedSprintId || null,
        ...(showCompletionFields ? {
          actualTime,
          actualDifficulty,
          completionComment: completionComment.trim() || null,
        } : {}),
      });
    }
  };

  const sprintOptions = sprints
    ? [
        { value: '' as string, label: 'Backlog (no sprint)' },
        ...sprints.map(s => ({ value: s.id, label: s.name }))
      ]
    : null;

  const impactOptions = [
    { value: '', label: 'None' },
    ...IMPACT_OPTIONS.map(o => ({ value: o.value.toString(), label: o.label }))
  ];

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="task-title" className={styles.label}>Title</label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Task title"
          className={styles.input}
          autoFocus
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="task-description" className={styles.label}>Description (optional)</label>
        <textarea
          id="task-description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Task description"
          className={styles.textarea}
          rows={3}
        />
      </div>

      <div className={styles.row}>
        <TimeSelect
          value={timeNeeded}
          onChange={setTimeNeeded}
          label="Time Needed"
        />

        <Select
          value={difficulty}
          onChange={setDifficulty}
          options={DIFFICULTY_OPTIONS}
          label="Difficulty"
        />
      </div>

      <div className={styles.row}>
        <Select
          value={impact}
          onChange={setImpact}
          options={impactOptions}
          label="Impact"
        />

        {sprintOptions && (
          <Select
            value={selectedSprintId}
            onChange={setSelectedSprintId}
            options={sprintOptions}
            label="Sprint"
          />
        )}
      </div>

      {showCompletionFields && (
        <>
          <div className={styles.row}>
            <TimeSelect
              value={actualTime}
              onChange={setActualTime}
              label="Actual Time"
            />
            <Select
              value={actualDifficulty}
              onChange={setActualDifficulty}
              options={DIFFICULTY_OPTIONS}
              label="Actual Difficulty"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="completion-comment" className={styles.label}>Completion Notes</label>
            <textarea
              id="completion-comment"
              value={completionComment}
              onChange={e => setCompletionComment(e.target.value)}
              placeholder="Any notes about this task..."
              className={styles.textarea}
              rows={2}
            />
          </div>
        </>
      )}

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!title.trim()}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
