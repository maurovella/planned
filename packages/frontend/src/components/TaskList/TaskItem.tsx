import { useState } from 'react';
import { Task, Sprint, Difficulty, Impact, UpdateTaskRequest, TIME_OPTIONS, DIFFICULTY_OPTIONS, IMPACT_OPTIONS } from '@task-tracker/shared';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { TaskForm } from './TaskForm';
import { SyncStatus } from '../../reward/types';
import styles from './TaskItem.module.css';

interface TaskItemProps {
  task: Task;
  allTasks: Task[];
  sprintId: string | null;
  onUpdate: (data: UpdateTaskRequest) => void;
  onUpdateOptimistic?: (data: UpdateTaskRequest) => {
    rollback: () => void;
    sync: () => Promise<Task>;
  };
  onDelete: () => void;
  sprints?: Sprint[];
  syncStatus?: SyncStatus;
  syncError?: string;
  onRetrySync?: (data: UpdateTaskRequest) => void;
  nextTaskTitle?: string | null;
  onFocusNext?: () => void;
}

export function TaskItem({
  task,
  onUpdate,
  onUpdateOptimistic,
  onDelete,
  sprints,
  syncStatus,
  syncError,
  onRetrySync,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  // For completed tasks, show actuals if available; otherwise show estimates
  const displayTime = task.completed && task.actualTime != null ? task.actualTime : task.timeNeeded;
  const displayDifficulty = task.completed && task.actualDifficulty != null ? task.actualDifficulty : task.difficulty;

  const timeLabel = TIME_OPTIONS.find(o => o.value === displayTime)?.label || `${displayTime} min`;
  const difficultyLabel = DIFFICULTY_OPTIONS.find(o => o.value === displayDifficulty)?.label || `${displayDifficulty}`;
  const impactLabel = task.impact ? (IMPACT_OPTIONS.find(o => o.value === task.impact)?.label || `${task.impact}`) : null;

  const handleUpdate = (data: { title: string; description: string; timeNeeded: number; difficulty: Difficulty; impact?: Impact; sprintId?: string | null; actualTime?: number | null; actualDifficulty?: Difficulty | null; completionComment?: string | null }) => {
    onUpdate(data);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete();
    setShowDeleteConfirm(false);
  };

  const handleCheckboxClick = () => {
    if (task.completed) {
      onUpdate({ completed: false, actualTime: null, actualDifficulty: null, completionComment: null });
    } else {
      // Show animation FIRST, then complete after a delay so the user sees it
      setJustCompleted(true);

      setTimeout(() => {
        setJustCompleted(false);
        if (onUpdateOptimistic) {
          const { sync } = onUpdateOptimistic({ completed: true });
          sync().catch(() => {});
        } else {
          onUpdate({ completed: true });
        }
      }, 700);
    }
  };

  const handleRetrySync = () => {
    if (onRetrySync) {
      onRetrySync({ completed: true });
    }
  };

  const handleUndoSync = () => {
    onUpdate({ completed: false, actualTime: null, actualDifficulty: null, completionComment: null });
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/task-id', task.id);
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const isChecked = task.completed || justCompleted;

  return (
    <>
      <div
        className={`${styles.item} ${task.completed ? styles.completed : ''} ${isDragging ? styles.dragging : ''} ${syncStatus === 'error' ? styles.syncError : ''} ${justCompleted ? styles.justCompleted : ''}`}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={() => setIsEditing(true)}
      >
        <div className={styles.checkbox}>
          <button
            className={`${styles.customCheckbox} ${isChecked ? styles.checked : ''} ${justCompleted ? styles.checkPop : ''}`}
            onClick={(e) => { e.stopPropagation(); handleCheckboxClick(); }}
            aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
            draggable={false}
          >
            {isChecked && (
              <svg className={styles.checkmark} viewBox="0 0 12 12">
                <polyline points="2 6 5 9 10 3" />
              </svg>
            )}
          </button>
          {justCompleted && <span className={styles.ripple} />}
        </div>

        {justCompleted && (
          <div className={styles.particles}>
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
            <span className={styles.particle} />
          </div>
        )}

        <div className={styles.content}>
          <div className={styles.title}>{task.title}</div>
          {task.description && (
            <div className={styles.description}>{task.description}</div>
          )}
          <div className={styles.meta}>
            <span className={styles.badge}>{timeLabel}</span>
            <span className={`${styles.badge} ${styles[`difficulty${displayDifficulty}`]}`}>
              {difficultyLabel}
            </span>
            {impactLabel && (
              <span className={`${styles.badge} ${styles[`impact${task.impact}`]}`}>
                {impactLabel}
              </span>
            )}
            {syncStatus === 'syncing' && (
              <span className={styles.syncBadge} data-testid="sync-saving">Saving...</span>
            )}
          </div>
          {task.completed && task.completionComment && (
            <div className={styles.actuals}>
              <span className={styles.completionComment}>{task.completionComment}</span>
            </div>
          )}

          {syncStatus === 'error' && (
            <div className={styles.syncErrorBar} data-testid="sync-error">
              <span>Save failed{syncError ? `: ${syncError}` : ''}.</span>
              <button className={styles.syncRetryBtn} onClick={(e) => { e.stopPropagation(); handleRetrySync(); }}>
                Retry
              </button>
              <button className={styles.syncUndoBtn} onClick={(e) => { e.stopPropagation(); handleUndoSync(); }}>
                Undo
              </button>
            </div>
          )}
        </div>

        <div className={styles.actions} onClick={e => e.stopPropagation()}>
          <Button
            size="small"
            variant="secondary"
            onClick={() => setIsEditing(true)}
            draggable={false}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="danger"
            onClick={() => setShowDeleteConfirm(true)}
            draggable={false}
          >
            Delete
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Task"
      >
        <TaskForm
          initialData={{
            title: task.title,
            description: task.description || '',
            timeNeeded: task.timeNeeded,
            difficulty: task.difficulty,
            impact: task.impact,
            sprintId: task.sprintId,
            actualTime: task.actualTime,
            actualDifficulty: task.actualDifficulty,
            completionComment: task.completionComment,
          }}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          submitLabel="Save"
          sprints={sprints}
          showCompletionFields={task.completed}
        />
      </Modal>

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Task"
      >
        <p className={styles.confirmText}>
          Are you sure you want to delete "{task.title}"?
        </p>
        <div className={styles.confirmActions}>
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
