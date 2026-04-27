import { useState } from 'react';
import { Project } from '@task-tracker/shared';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ProjectForm } from './ProjectForm';
import styles from './ProjectItem.module.css';

interface ProjectItemProps {
  project: Project;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (name: string) => void;
  onDelete: () => void;
}

export function ProjectItem({
  project,
  isSelected,
  onSelect,
  onUpdate,
  onDelete
}: ProjectItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleUpdate = (name: string) => {
    onUpdate(name);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete();
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div
        className={`${styles.item} ${isSelected ? styles.selected : ''}`}
        onClick={onSelect}
      >
        <span className={styles.name}>{project.name}</span>
        <div className={styles.actions}>
          <Button
            size="small"
            variant="secondary"
            onClick={e => {
              e.stopPropagation();
              setIsEditing(true);
            }}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="danger"
            onClick={e => {
              e.stopPropagation();
              setShowDeleteConfirm(true);
            }}
          >
            Delete
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Project"
      >
        <ProjectForm
          initialName={project.name}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          submitLabel="Save"
        />
      </Modal>

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Project"
      >
        <p className={styles.confirmText}>
          Are you sure you want to delete "{project.name}"? This will also delete all tasks in this project.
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
