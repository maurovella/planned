import { useState } from 'react';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '@task-tracker/shared';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ProjectForm } from './ProjectForm';
import { ProjectItem } from './ProjectItem';
import styles from './ProjectList.module.css';

interface ProjectListProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  onCreateProject: (data: CreateProjectRequest) => Promise<void>;
  onUpdateProject: (id: string, data: UpdateProjectRequest) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

export function ProjectList({
  projects,
  loading,
  error,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  onUpdateProject,
  onDeleteProject
}: ProjectListProps) {
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async (name: string) => {
    await onCreateProject({ name });
    setIsCreating(false);
  };

  if (loading) {
    return <div className={styles.loading}>Loading projects...</div>;
  }

  if (error) {
    return <div className={styles.error}>Error: {error}</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Projects</h2>
        <Button size="small" onClick={() => setIsCreating(true)}>
          + New
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className={styles.empty}>
          No projects yet. Create your first project to get started.
        </div>
      ) : (
        <div className={styles.list}>
          {projects.map(project => (
            <ProjectItem
              key={project.id}
              project={project}
              isSelected={project.id === selectedProjectId}
              onSelect={() => onSelectProject(project.id)}
              onUpdate={(name) => onUpdateProject(project.id, { name })}
              onDelete={() => onDeleteProject(project.id)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        title="Create Project"
      >
        <ProjectForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreating(false)}
        />
      </Modal>
    </div>
  );
}
