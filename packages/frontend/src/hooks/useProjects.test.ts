import { renderHook, act, waitFor } from '@testing-library/react';
import { useProjects } from './useProjects';
import { projectsApi } from '../services/api';
import { Project } from '@task-tracker/shared';

jest.mock('../services/api');

describe('useProjects', () => {
  const mockProject: Project = {
    id: '1',
    name: 'Test Project',
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (projectsApi.getAll as jest.Mock).mockResolvedValue([mockProject]);
  });

  it('should fetch projects on mount', async () => {
    const { result } = renderHook(() => useProjects());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.projects).toEqual([mockProject]);
    expect(result.current.error).toBeNull();
  });

  it('should handle fetch error', async () => {
    (projectsApi.getAll as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
    expect(result.current.projects).toEqual([]);
  });

  it('should select a project', async () => {
    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.selectProject('1');
    });

    expect(result.current.selectedProjectId).toBe('1');

    act(() => {
      result.current.selectProject(null);
    });

    expect(result.current.selectedProjectId).toBeNull();
  });

  it('should create a project', async () => {
    const newProject: Project = { id: '2', name: 'New Project', createdAt: '2024-01-02T00:00:00.000Z' };
    (projectsApi.create as jest.Mock).mockResolvedValue(newProject);

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    let created: Project;
    await act(async () => {
      created = await result.current.createProject({ name: 'New Project' });
    });

    expect(created!).toEqual(newProject);
    expect(result.current.projects).toContainEqual(newProject);
  });

  it('should update a project', async () => {
    const updatedProject: Project = { ...mockProject, name: 'Updated' };
    (projectsApi.update as jest.Mock).mockResolvedValue(updatedProject);

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.updateProject('1', { name: 'Updated' });
    });

    expect(result.current.projects[0].name).toBe('Updated');
  });

  it('should delete a project', async () => {
    (projectsApi.delete as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.deleteProject('1');
    });

    expect(result.current.projects).toHaveLength(0);
  });

  it('should clear selected project when deleted', async () => {
    (projectsApi.delete as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.selectProject('1');
    });

    expect(result.current.selectedProjectId).toBe('1');

    await act(async () => {
      await result.current.deleteProject('1');
    });

    expect(result.current.selectedProjectId).toBeNull();
  });

  it('should refresh projects', async () => {
    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const newProjects = [mockProject, { id: '2', name: 'New', createdAt: '2024-01-02T00:00:00.000Z' }];
    (projectsApi.getAll as jest.Mock).mockResolvedValue(newProjects);

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.projects).toEqual(newProjects);
  });
});
