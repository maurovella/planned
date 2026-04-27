import { projectsApi, tasksApi, ApiError } from './api';
import { Project, Task } from '@task-tracker/shared';

describe('API Service', () => {
  const mockProject: Project = {
    id: '1',
    name: 'Test Project',
    createdAt: '2024-01-01T00:00:00.000Z'
  };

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
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('projectsApi', () => {
    describe('getAll', () => {
      it('should fetch all projects', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: [mockProject] })
        });

        const result = await projectsApi.getAll();

        expect(result).toEqual([mockProject]);
        expect(fetch).toHaveBeenCalledWith('/api/projects');
      });

      it('should throw ApiError on failure', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: false,
          status: 500,
          json: () => Promise.resolve({ error: 'Server error' })
        });

        await expect(projectsApi.getAll()).rejects.toThrow(ApiError);
      });
    });

    describe('getById', () => {
      it('should fetch project by id', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: mockProject })
        });

        const result = await projectsApi.getById('1');

        expect(result).toEqual(mockProject);
        expect(fetch).toHaveBeenCalledWith('/api/projects/1');
      });
    });

    describe('create', () => {
      it('should create a project', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: mockProject })
        });

        const result = await projectsApi.create({ name: 'Test Project' });

        expect(result).toEqual(mockProject);
        expect(fetch).toHaveBeenCalledWith('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Test Project' })
        });
      });
    });

    describe('update', () => {
      it('should update a project', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: { ...mockProject, name: 'Updated' } })
        });

        const result = await projectsApi.update('1', { name: 'Updated' });

        expect(result.name).toBe('Updated');
        expect(fetch).toHaveBeenCalledWith('/api/projects/1', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Updated' })
        });
      });
    });

    describe('delete', () => {
      it('should delete a project', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 204
        });

        await projectsApi.delete('1');

        expect(fetch).toHaveBeenCalledWith('/api/projects/1', {
          method: 'DELETE'
        });
      });
    });
  });

  describe('tasksApi', () => {
    describe('getAll', () => {
      it('should fetch all tasks', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: [mockTask] })
        });

        const result = await tasksApi.getAll();

        expect(result).toEqual([mockTask]);
        expect(fetch).toHaveBeenCalledWith('/api/tasks');
      });

      it('should fetch tasks filtered by projectId', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: [mockTask] })
        });

        const result = await tasksApi.getAll('project-1');

        expect(result).toEqual([mockTask]);
        expect(fetch).toHaveBeenCalledWith('/api/tasks?projectId=project-1');
      });
    });

    describe('getById', () => {
      it('should fetch task by id', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: mockTask })
        });

        const result = await tasksApi.getById('1');

        expect(result).toEqual(mockTask);
      });
    });

    describe('create', () => {
      it('should create a task', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: mockTask })
        });

        const result = await tasksApi.create({
          projectId: 'project-1',
          title: 'Test Task',
          timeNeeded: 60,
          difficulty: 3
        });

        expect(result).toEqual(mockTask);
      });
    });

    describe('update', () => {
      it('should update a task', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ data: { ...mockTask, completed: true } })
        });

        const result = await tasksApi.update('1', { completed: true });

        expect(result.completed).toBe(true);
      });
    });

    describe('delete', () => {
      it('should delete a task', async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 204
        });

        await tasksApi.delete('1');

        expect(fetch).toHaveBeenCalledWith('/api/tasks/1', {
          method: 'DELETE'
        });
      });
    });
  });

  describe('error handling', () => {
    it('should handle non-JSON error response', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON'))
      });

      await expect(projectsApi.getAll()).rejects.toThrow('Unknown error');
    });

    it('should include status code in ApiError', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: 'Not found' })
      });

      try {
        await projectsApi.getById('999');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).status).toBe(404);
        expect((error as ApiError).message).toBe('Not found');
      }
    });
  });
});
