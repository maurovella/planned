import { Project } from '@task-tracker/shared';
import styles from './IconRail.module.css';

interface IconRailProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function IconRail({
  projects,
  selectedProjectId,
  onSelectProject,
  onNewProject,
  expanded,
  onToggleExpanded
}: IconRailProps) {
  return (
    <nav className={`${styles.rail} ${expanded ? styles.expanded : ''}`}>
      <button
        className={`${styles.toggleButton} ${expanded ? styles.toggleExpanded : ''}`}
        onClick={onToggleExpanded}
        aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        <svg viewBox="0 0 16 16" className={styles.chevron}>
          <polyline points="6 3 11 8 6 13" />
        </svg>
      </button>

      <div className={styles.projects}>
        {projects.map(project => (
          <button
            key={project.id}
            className={`${styles.projectIcon} ${project.id === selectedProjectId ? styles.selected : ''}`}
            onClick={() => onSelectProject(project.id)}
            title={project.name}
          >
            <span className={styles.iconLetter}>{project.name.charAt(0).toUpperCase()}</span>
            {expanded && <span className={styles.projectLabel}>{project.name}</span>}
          </button>
        ))}
      </div>

      <button
        className={styles.addButton}
        onClick={onNewProject}
        title="New Project"
      >
        <span>+</span>
        {expanded && <span className={styles.projectLabel}>New Project</span>}
      </button>
    </nav>
  );
}
