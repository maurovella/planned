import { renderHook, act, waitFor } from '@testing-library/react';
import { useTasks } from './useTasks';
import { tasksApi } from '../services/api';
import { Task } from '@task-tracker/shared';

jest.mock('../services/api');

describe('useTasks', () => {
  const mockTask: Task = {
    id: '1',
    projectId: 'project-1',
    title: 'Test Task',
    description: 'Description',
    timeNeeded: 60,
    difficulty: 3,
    completed: false,
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (tasksApi.getAll as jest.Mock).mockResolvedValue([mockTask]);
  });

  it('should not fetch tasks when projectId is null', async () => {
    const { result } = renderHook(() => useTasks(null));

    expect(result.current.tasks).toEqual([]);
    expect(tasksApi.getAll).not.toHaveBeenCalled();
  });

  it('should fetch tasks when projectId is provided', async () => {
    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tasks).toEqual([mockTask]);
    expect(tasksApi.getAll).toHaveBeenCalledWith('project-1');
  });

  it('should handle fetch error', async () => {
    (tasksApi.getAll as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
  });

  it('should create a task', async () => {
    const newTask: Task = { ...mockTask, id: '2', title: 'New Task' };
    (tasksApi.create as jest.Mock).mockResolvedValue(newTask);

    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.createTask({
        projectId: 'project-1',
        title: 'New Task',
        timeNeeded: 60,
        difficulty: 3
      });
    });

    expect(result.current.tasks).toContainEqual(newTask);
  });

  it('should update a task', async () => {
    const updatedTask: Task = { ...mockTask, title: 'Updated' };
    (tasksApi.update as jest.Mock).mockResolvedValue(updatedTask);

    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.updateTask('1', { title: 'Updated' });
    });

    expect(result.current.tasks[0].title).toBe('Updated');
  });

  it('should delete a task', async () => {
    (tasksApi.delete as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.deleteTask('1');
    });

    expect(result.current.tasks).toHaveLength(0);
  });

  it('should toggle complete', async () => {
    const completedTask: Task = { ...mockTask, completed: true };
    (tasksApi.update as jest.Mock).mockResolvedValue(completedTask);

    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.toggleComplete('1');
    });

    expect(result.current.tasks[0].completed).toBe(true);
    expect(tasksApi.update).toHaveBeenCalledWith('1', { completed: true });
  });

  it('should throw when toggling non-existent task', async () => {
    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await expect(
      act(async () => {
        await result.current.toggleComplete('nonexistent');
      })
    ).rejects.toThrow('Task not found');
  });

  it('should refresh tasks', async () => {
    const { result } = renderHook(() => useTasks('project-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const newTasks = [mockTask, { ...mockTask, id: '2', title: 'Task 2' }];
    (tasksApi.getAll as jest.Mock).mockResolvedValue(newTasks);

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.tasks).toEqual(newTasks);
  });

  it('should refetch when projectId changes', async () => {
    const { result, rerender } = renderHook(
      ({ projectId }) => useTasks(projectId),
      { initialProps: { projectId: 'project-1' } }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const project2Tasks = [{ ...mockTask, id: '2', projectId: 'project-2' }];
    (tasksApi.getAll as jest.Mock).mockResolvedValue(project2Tasks);

    rerender({ projectId: 'project-2' });

    await waitFor(() => {
      expect(result.current.tasks).toEqual(project2Tasks);
    });

    expect(tasksApi.getAll).toHaveBeenCalledWith('project-2');
  });
});
