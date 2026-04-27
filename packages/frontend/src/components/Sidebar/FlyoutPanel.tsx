import { useState, useRef, useEffect } from 'react';
import { Project, Sprint, getSprintStatus } from '@task-tracker/shared';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ProjectForm } from '../ProjectList/ProjectForm';
import { SprintForm } from './SprintForm';
import styles from './FlyoutPanel.module.css';

interface FlyoutPanelProps {
  project: Project;
  sprints: Sprint[];
  selectedSprintId: string | null;
  onSelectSprint: (id: string | null) => void;
  onUpdateProject: (name: string) => void;
  onDeleteProject: () => void;
  onCreateSprint: (data: { name: string; startDate: string; endDate: string }) => void;
  onDeleteSprint: (id: string) => void;
  onDropTask?: (taskId: string, sprintId: string | null) => void;
  onRenameSprint?: (id: string, name: string) => void;
}

export function FlyoutPanel({
  project,
  sprints,
  selectedSprintId,
  onSelectSprint,
  onUpdateProject,
  onDeleteProject,
  onCreateSprint,
  onDeleteSprint,
  onDropTask,
  onRenameSprint
}: FlyoutPanelProps) {
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isCreatingSprint, setIsCreatingSprint] = useState(false);
  const [dragOverSprintId, setDragOverSprintId] = useState<string | null>(null);
  const [editingSprintId, setEditingSprintId] = useState<string | null>(null);
  const [editSprintValue, setEditSprintValue] = useState('');
  const sprintInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingSprintId && sprintInputRef.current) {
      sprintInputRef.current.focus();
      sprintInputRef.current.select();
    }
  }, [editingSprintId]);

  const handleSprintDoubleClick = (sprint: Sprint) => {
    setEditingSprintId(sprint.id);
    setEditSprintValue(sprint.name);
  };

  const commitSprintRename = () => {
    const trimmed = editSprintValue.trim();
    if (editingSprintId && trimmed && onRenameSprint) {
      const sprint = sprints.find(s => s.id === editingSprintId);
      if (sprint && trimmed !== sprint.name) {
        onRenameSprint(editingSprintId, trimmed);
      }
    }
    setEditingSprintId(null);
  };

  const handleSprintKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      commitSprintRename();
    } else if (e.key === 'Escape') {
      setEditingSprintId(null);
    }
  };

  const handleUpdateProject = (name: string) => {
    onUpdateProject(name);
    setIsEditingProject(false);
  };

  const handleDeleteProject = () => {
    onDeleteProject();
    setShowDeleteConfirm(false);
  };

  const handleCreateSprint = (data: { name: string; startDate: string; endDate: string }) => {
    onCreateSprint(data);
    setIsCreatingSprint(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (id: string | null) => {
    setDragOverSprintId(id === null ? 'backlog' : id);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (!e.currentTarget.contains(relatedTarget)) {
      setDragOverSprintId(null);
    }
  };

  const handleDrop = (e: React.DragEvent, sprintId: string | null) => {
    e.preventDefault();
    setDragOverSprintId(null);
    const taskId = e.dataTransfer.getData('application/task-id');
    if (taskId && onDropTask) {
      onDropTask(taskId, sprintId);
    }
  };

  const sortedSprints = [...sprints].sort((a, b) => {
    const statusOrder = { active: 0, upcoming: 1, completed: 2 };
    const aStatus = getSprintStatus(a);
    const bStatus = getSprintStatus(b);
    return statusOrder[aStatus] - statusOrder[bStatus];
  });

  return (
    <>
      <div className={styles.panel}>
        <div className={styles.projectHeader}>
          <h2 className={styles.projectName}>{project.name}</h2>
          <div className={styles.projectActions}>
            <Button size="small" variant="secondary" onClick={() => setIsEditingProject(true)}>
              Edit
            </Button>
            <Button size="small" variant="danger" onClick={() => setShowDeleteConfirm(true)}>
              Delete
            </Button>
          </div>
        </div>

        <div className={styles.sprintsSection}>
          <div className={styles.sprintsHeader}>
            <span className={styles.sprintsLabel}>Sprints</span>
            <Button size="small" onClick={() => setIsCreatingSprint(true)}>
              + Sprint
            </Button>
          </div>

          <div className={styles.sprintList}>
            {sortedSprints.map(sprint => {
              const status = getSprintStatus(sprint);
              const isEditing = editingSprintId === sprint.id;
              return (
                <div
                  key={sprint.id}
                  role="button"
                  tabIndex={0}
                  className={`${styles.sprintItem} ${sprint.id === selectedSprintId ? styles.selectedSprint : ''} ${dragOverSprintId === sprint.id ? styles.dropTarget : ''}`}
                  onClick={() => !isEditing && onSelectSprint(sprint.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); !isEditing && onSelectSprint(sprint.id); } }}
                  onDoubleClick={() => handleSprintDoubleClick(sprint)}
                  onDragOver={handleDragOver}
                  onDragEnter={() => handleDragEnter(sprint.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, sprint.id)}
                >
                  <div className={styles.sprintInfo}>
                    {isEditing ? (
                      <input
                        ref={sprintInputRef}
                        className={styles.sprintNameInput}
                        value={editSprintValue}
                        onChange={e => setEditSprintValue(e.target.value)}
                        onBlur={commitSprintRename}
                        onKeyDown={handleSprintKeyDown}
                        onClick={e => e.stopPropagation()}
                      />
                    ) : (
                      <span className={styles.sprintName}>{sprint.name}</span>
                    )}
                    <span className={`${styles.statusBadge} ${styles[status]}`}>
                      {status}
                    </span>
                  </div>
                  <button
                    className={styles.deleteSprintBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSprint(sprint.id);
                    }}
                    title="Delete sprint"
                  >
                    &times;
                  </button>
                </div>
              );
            })}
          </div>

          <button
            className={`${styles.sprintItem} ${styles.backlogItem} ${selectedSprintId === null ? styles.selectedSprint : ''} ${dragOverSprintId === 'backlog' ? styles.dropTarget : ''}`}
            onClick={() => onSelectSprint(null)}
            onDragOver={handleDragOver}
            onDragEnter={() => handleDragEnter(null)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, null)}
          >
            <span className={styles.sprintName}>Backlog</span>
          </button>
        </div>
      </div>

      <Modal isOpen={isEditingProject} onClose={() => setIsEditingProject(false)} title="Edit Project">
        <ProjectForm
          initialName={project.name}
          onSubmit={handleUpdateProject}
          onCancel={() => setIsEditingProject(false)}
          submitLabel="Save"
        />
      </Modal>

      <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Project">
        <p className={styles.confirmText}>
          Are you sure you want to delete "{project.name}"? This will also delete all tasks and sprints.
        </p>
        <div className={styles.confirmActions}>
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteProject}>Delete</Button>
        </div>
      </Modal>

      <Modal isOpen={isCreatingSprint} onClose={() => setIsCreatingSprint(false)} title="Create Sprint">
        <SprintForm
          onSubmit={handleCreateSprint}
          onCancel={() => setIsCreatingSprint(false)}
        />
      </Modal>
    </>
  );
}
