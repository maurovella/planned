import { useState } from 'react';
import { useProjects } from './hooks/useProjects';
import { useTasks } from './hooks/useTasks';
import { useSprints } from './hooks/useSprints';
import { IconRail } from './components/Sidebar/IconRail';
import { FlyoutPanel } from './components/Sidebar/FlyoutPanel';
import { MainContent } from './components/MainContent/MainContent';
import { Modal } from './components/common/Modal';
import { ProjectForm } from './components/ProjectList/ProjectForm';
import { RewardSettingsProvider } from './reward/RewardSettingsContext';
import styles from './App.module.css';

export function App() {
  const {
    projects,
    loading: projectsLoading,
    selectedProjectId,
    selectProject,
    createProject,
    updateProject,
    deleteProject
  } = useProjects();

  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    createTask,
    updateTask,
    updateTaskOptimistic,
    deleteTask,
    syncStates,
    retrySyncTask,
  } = useTasks(selectedProjectId);

  const {
    sprints,
    selectedSprintId,
    selectSprint,
    createSprint,
    updateSprint,
    deleteSprint
  } = useSprints(selectedProjectId);

  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const handleSelectProject = (id: string) => {
    selectProject(id);
    setFlyoutOpen(true);
  };

  const handleCreateProject = async (name: string) => {
    const project = await createProject({ name });
    selectProject(project.id);
    setFlyoutOpen(true);
    setIsCreatingProject(false);
  };

  const handleDeleteProject = async () => {
    if (selectedProjectId) {
      await deleteProject(selectedProjectId);
      setFlyoutOpen(false);
    }
  };

  const handleDropTask = async (taskId: string, sprintId: string | null) => {
    await updateTask(taskId, { sprintId });
  };

  return (
    <RewardSettingsProvider>
      <div className={styles.app}>
        <IconRail
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          onNewProject={() => setIsCreatingProject(true)}
          expanded={sidebarExpanded}
          onToggleExpanded={() => setSidebarExpanded(prev => !prev)}
        />

        <div className={styles.main}>
          {flyoutOpen && selectedProject && (
            <FlyoutPanel
              project={selectedProject}
              sprints={sprints}
              selectedSprintId={selectedSprintId}
              onSelectSprint={selectSprint}
              onUpdateProject={async (name) => { await updateProject(selectedProjectId!, { name }); }}
              onDeleteProject={handleDeleteProject}
              onCreateSprint={async (data) => {
                await createSprint({
                  projectId: selectedProjectId!,
                  ...data
                });
              }}
              onDeleteSprint={async (id) => { await deleteSprint(id); }}
              onDropTask={handleDropTask}
              onRenameSprint={async (id, name) => { await updateSprint(id, { name }); }}
            />
          )}

          <section className={styles.content}>
            {selectedProject ? (
              <MainContent
                project={selectedProject}
                sprints={sprints}
                allProjectSprints={sprints}
                allProjectTasks={tasks}
                selectedSprintId={selectedSprintId}
                onSelectSprint={selectSprint}
                tasks={tasks}
                tasksLoading={tasksLoading}
                tasksError={tasksError}
                onCreateTask={async (data) => { await createTask(data); }}
                onUpdateTask={async (id, data) => { await updateTask(id, data); }}
                onUpdateTaskOptimistic={(id, data) => updateTaskOptimistic(id, data)}
                onDeleteTask={async (id) => { await deleteTask(id); }}
                onRetrySyncTask={async (id, data) => retrySyncTask(id, data)}
                onDropTask={handleDropTask}
                onRenameSprint={async (id, name) => { await updateSprint(id, { name }); }}
                syncStates={syncStates}
              />
            ) : (
              <div className={styles.placeholder}>
                {projectsLoading ? 'Loading...' : 'Select or create a project to get started'}
              </div>
            )}
          </section>
        </div>

        <Modal
          isOpen={isCreatingProject}
          onClose={() => setIsCreatingProject(false)}
          title="Create Project"
        >
          <ProjectForm
            onSubmit={handleCreateProject}
            onCancel={() => setIsCreatingProject(false)}
          />
        </Modal>
      </div>
    </RewardSettingsProvider>
  );
}
