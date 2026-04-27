import { useState, useEffect, useCallback } from 'react';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '@task-tracker/shared';
import { projectsApi } from '../services/api';

interface UseProjectsResult {
  projects: Project[];
  loading: boolean;
  error: string | null;
  selectedProjectId: string | null;
  selectProject: (id: string | null) => void;
  createProject: (data: CreateProjectRequest) => Promise<Project>;
  updateProject: (id: string, data: UpdateProjectRequest) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useProjects(): UseProjectsResult {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await projectsApi.getAll();
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const selectProject = useCallback((id: string | null) => {
    setSelectedProjectId(id);
  }, []);

  const createProject = useCallback(async (data: CreateProjectRequest): Promise<Project> => {
    const project = await projectsApi.create(data);
    setProjects(prev => [...prev, project]);
    return project;
  }, []);

  const updateProject = useCallback(async (id: string, data: UpdateProjectRequest): Promise<Project> => {
    const updated = await projectsApi.update(id, data);
    setProjects(prev => prev.map(p => p.id === id ? updated : p));
    return updated;
  }, []);

  const deleteProject = useCallback(async (id: string): Promise<void> => {
    await projectsApi.delete(id);
    setProjects(prev => prev.filter(p => p.id !== id));
    if (selectedProjectId === id) {
      setSelectedProjectId(null);
    }
  }, [selectedProjectId]);

  return {
    projects,
    loading,
    error,
    selectedProjectId,
    selectProject,
    createProject,
    updateProject,
    deleteProject,
    refresh: fetchProjects
  };
}
