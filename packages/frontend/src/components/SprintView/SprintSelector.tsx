import { useState, useRef, useEffect } from 'react';
import { Sprint, getSprintStatus } from '@task-tracker/shared';
import styles from './SprintSelector.module.css';

interface SprintSelectorProps {
  sprints: Sprint[];
  selectedSprintId: string | null;
  onSelectSprint: (id: string | null) => void;
  onDropTask?: (taskId: string, sprintId: string | null) => void;
  onRenameSprint?: (id: string, name: string) => void;
}

export function SprintSelector({
  sprints,
  selectedSprintId,
  onSelectSprint,
  onDropTask,
  onRenameSprint
}: SprintSelectorProps) {
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  if (sprints.length === 0) return null;

  const handleDoubleClick = (sprint: Sprint) => {
    setEditingId(sprint.id);
    setEditValue(sprint.name);
  };

  const commitRename = () => {
    const trimmed = editValue.trim();
    if (editingId && trimmed && onRenameSprint) {
      const sprint = sprints.find(s => s.id === editingId);
      if (sprint && trimmed !== sprint.name) {
        onRenameSprint(editingId, trimmed);
      }
    }
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      commitRename();
    } else if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (id: string | null) => {
    setDragOverId(id === null ? 'backlog' : id);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (!e.currentTarget.contains(relatedTarget)) {
      setDragOverId(null);
    }
  };

  const handleDrop = (e: React.DragEvent, sprintId: string | null) => {
    e.preventDefault();
    setDragOverId(null);
    const taskId = e.dataTransfer.getData('application/task-id');
    if (taskId && onDropTask) {
      onDropTask(taskId, sprintId);
    }
  };

  return (
    <div className={styles.selector}>
      <button
        className={`${styles.pill} ${selectedSprintId === null ? styles.active : ''} ${dragOverId === 'backlog' ? styles.dropTarget : ''}`}
        onClick={() => onSelectSprint(null)}
        onDragOver={handleDragOver}
        onDragEnter={() => handleDragEnter(null)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, null)}
      >
        Backlog
      </button>
      {sprints.map(sprint => {
        const status = getSprintStatus(sprint);
        const isEditing = editingId === sprint.id;

        if (isEditing) {
          return (
            <input
              key={sprint.id}
              ref={inputRef}
              className={`${styles.pill} ${styles.editInput} ${sprint.id === selectedSprintId ? styles.active : ''}`}
              value={editValue}
              onChange={e => setEditValue(e.target.value)}
              onBlur={commitRename}
              onKeyDown={handleKeyDown}
            />
          );
        }

        return (
          <button
            key={sprint.id}
            className={`${styles.pill} ${sprint.id === selectedSprintId ? styles.active : ''} ${dragOverId === sprint.id ? styles.dropTarget : ''}`}
            onClick={() => onSelectSprint(sprint.id)}
            onDoubleClick={() => handleDoubleClick(sprint)}
            onDragOver={handleDragOver}
            onDragEnter={() => handleDragEnter(sprint.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, sprint.id)}
          >
            {sprint.name}
            {status === 'active' && <span className={styles.activeDot} />}
          </button>
        );
      })}
    </div>
  );
}
