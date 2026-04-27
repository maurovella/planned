import { useState } from 'react';
import { Task, Sprint, CreateTaskRequest, UpdateTaskRequest, Impact } from '@task-tracker/shared';
import { SyncStatus } from '../../reward/types';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { TaskForm } from './TaskForm';
import { TaskItem } from './TaskItem';
import styles from './TaskList.module.css';

interface SyncState {
  taskId: string;
  status: SyncStatus;
  error?: string;
}

interface TaskListProps {
  projectId: string | null;
  projectName: string | null;
  tasks: Task[];
  loading: boolean;
  error: string | null;
  onCreateTask: (data: CreateTaskRequest) => Promise<void>;
  onUpdateTask: (id: string, data: UpdateTaskRequest) => Promise<void>;
  onUpdateTaskOptimistic?: (id: string, data: UpdateTaskRequest) => {
    rollback: () => void;
    sync: () => Promise<Task>;
  };
  onDeleteTask: (id: string) => Promise<void>;
  onRetrySyncTask?: (id: string, data: UpdateTaskRequest) => Promise<Task>;
  sprintId?: string | null;
  sprints?: Sprint[];
  syncStates?: SyncState[];
}

export function TaskList({
  projectId,
  projectName,
  tasks,
  loading,
  error,
  onCreateTask,
  onUpdateTask,
  onUpdateTaskOptimistic,
  onDeleteTask,
  onRetrySyncTask,
  sprintId,
  sprints,
  syncStates = [],
}: TaskListProps) {
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async (data: { title: string; description: string; timeNeeded: number; difficulty: number; impact?: Impact; sprintId?: string | null }) => {
    if (!projectId) return;
    await onCreateTask({
      projectId,
      title: data.title,
      description: data.description || undefined,
      timeNeeded: data.timeNeeded,
      difficulty: data.difficulty as CreateTaskRequest['difficulty'],
      impact: data.impact,
      sprintId: data.sprintId !== undefined ? data.sprintId : sprintId
    });
    setIsCreating(false);
  };

  if (!projectId) {
    return (
      <div className={styles.container}>
        <div className={styles.placeholder}>
          Select a project to view tasks
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading tasks...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>Error: {error}</div>
      </div>
    );
  }

  const incompleteTasks = [...tasks.filter(t => !t.completed)].sort((a, b) => (b.impact ?? 0) - (a.impact ?? 0));
  const completedTasks = tasks.filter(t => t.completed);

  // Find next task title for suggestion after completing a task
  const getNextTaskTitle = (taskId: string): string | null => {
    const idx = incompleteTasks.findIndex(t => t.id === taskId);
    if (idx >= 0 && idx < incompleteTasks.length - 1) {
      return incompleteTasks[idx + 1].title;
    }
    if (incompleteTasks.length > 0 && incompleteTasks[0].id !== taskId) {
      return incompleteTasks[0].title;
    }
    return null;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          {sprintId ? 'Tasks' : projectName ? `${projectName} — Backlog` : projectName}
        </h2>
        <Button size="small" onClick={() => setIsCreating(true)}>
          + Add Task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <div className={styles.empty}>
          No tasks yet. Add your first task to get started.
        </div>
      ) : (
        <div className={styles.list}>
          {incompleteTasks.length > 0 && (
            <h3 className={styles.sectionTitle}>To Do ({incompleteTasks.length})</h3>
          )}
          {incompleteTasks.map(task => {
            const ss = syncStates.find(s => s.taskId === task.id);
            return (
              <TaskItem
                key={task.id}
                task={task}
                allTasks={tasks}
                sprintId={sprintId ?? null}
                onUpdate={(data) => onUpdateTask(task.id, data)}
                onUpdateOptimistic={onUpdateTaskOptimistic ? (data) => onUpdateTaskOptimistic(task.id, data) : undefined}
                onDelete={() => onDeleteTask(task.id)}
                sprints={sprints}
                syncStatus={ss?.status}
                syncError={ss?.error}
                onRetrySync={onRetrySyncTask ? (data) => { onRetrySyncTask(task.id, data).catch(() => {}); } : undefined}
                nextTaskTitle={getNextTaskTitle(task.id)}
              />
            );
          })}
          {completedTasks.length > 0 && (
            <h3 className={styles.sectionTitle}>Completed ({completedTasks.length})</h3>
          )}
          {completedTasks.map(task => {
            const ss = syncStates.find(s => s.taskId === task.id);
            return (
              <TaskItem
                key={task.id}
                task={task}
                allTasks={tasks}
                sprintId={sprintId ?? null}
                onUpdate={(data) => onUpdateTask(task.id, data)}
                onUpdateOptimistic={onUpdateTaskOptimistic ? (data) => onUpdateTaskOptimistic(task.id, data) : undefined}
                onDelete={() => onDeleteTask(task.id)}
                sprints={sprints}
                syncStatus={ss?.status}
                syncError={ss?.error}
                onRetrySync={onRetrySyncTask ? (data) => { onRetrySyncTask(task.id, data).catch(() => {}); } : undefined}
              />
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        title="Add Task"
      >
        <TaskForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreating(false)}
          sprintId={sprintId}
          sprints={sprints}
        />
      </Modal>
    </div>
  );
}
