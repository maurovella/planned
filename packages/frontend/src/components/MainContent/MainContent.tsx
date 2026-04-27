import { Project, Sprint, Task, CreateTaskRequest, UpdateTaskRequest } from '@task-tracker/shared';
import { SyncStatus } from '../../reward/types';
import { SprintSelector } from '../SprintView/SprintSelector';
import { SprintDashboard } from '../SprintView/SprintDashboard';
import { TaskList } from '../TaskList/TaskList';
import styles from './MainContent.module.css';

interface SyncState {
  taskId: string;
  status: SyncStatus;
  error?: string;
}

interface MainContentProps {
  project: Project;
  sprints: Sprint[];
  allProjectSprints: Sprint[];
  allProjectTasks: Task[];
  selectedSprintId: string | null;
  onSelectSprint: (id: string | null) => void;
  tasks: Task[];
  tasksLoading: boolean;
  tasksError: string | null;
  onCreateTask: (data: CreateTaskRequest) => Promise<void>;
  onUpdateTask: (id: string, data: UpdateTaskRequest) => Promise<void>;
  onUpdateTaskOptimistic?: (id: string, data: UpdateTaskRequest) => {
    rollback: () => void;
    sync: () => Promise<Task>;
  };
  onDeleteTask: (id: string) => Promise<void>;
  onRetrySyncTask?: (id: string, data: UpdateTaskRequest) => Promise<Task>;
  onDropTask?: (taskId: string, sprintId: string | null) => void;
  onRenameSprint?: (id: string, name: string) => void;
  syncStates?: SyncState[];
}

export function MainContent({
  project,
  sprints,
  allProjectSprints,
  allProjectTasks,
  selectedSprintId,
  onSelectSprint,
  tasks,
  tasksLoading,
  tasksError,
  onCreateTask,
  onUpdateTask,
  onUpdateTaskOptimistic,
  onDeleteTask,
  onRetrySyncTask,
  onDropTask,
  onRenameSprint,
  syncStates,
}: MainContentProps) {
  const selectedSprint = sprints.find(s => s.id === selectedSprintId);

  // Filter tasks based on sprint selection
  const filteredTasks = selectedSprintId
    ? tasks.filter(t => t.sprintId === selectedSprintId)
    : tasks.filter(t => !t.sprintId);

  return (
    <div className={styles.wrapper} key={`${project.id}-${selectedSprintId}`}>
      <SprintSelector
        sprints={sprints}
        selectedSprintId={selectedSprintId}
        onSelectSprint={onSelectSprint}
        onDropTask={onDropTask}
        onRenameSprint={onRenameSprint}
      />

      {selectedSprint && (
        <SprintDashboard
          sprint={selectedSprint}
          tasks={filteredTasks}
          allProjectSprints={allProjectSprints}
          allProjectTasks={allProjectTasks}
        />
      )}

      <TaskList
        projectId={project.id}
        projectName={project.name}
        tasks={filteredTasks}
        loading={tasksLoading}
        error={tasksError}
        onCreateTask={onCreateTask}
        onUpdateTask={onUpdateTask}
        onUpdateTaskOptimistic={onUpdateTaskOptimistic}
        onDeleteTask={onDeleteTask}
        onRetrySyncTask={onRetrySyncTask}
        sprintId={selectedSprintId}
        sprints={sprints}
        syncStates={syncStates}
      />
    </div>
  );
}
