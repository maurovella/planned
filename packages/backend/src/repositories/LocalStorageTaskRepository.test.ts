import { LocalStorageTaskRepository } from './LocalStorageTaskRepository';
import { StorageService } from '../services/storage';
import { Task, CreateTaskRequest } from '@task-tracker/shared';

describe('LocalStorageTaskRepository', () => {
  let repository: LocalStorageTaskRepository;
  let mockStorage: jest.Mocked<StorageService>;

  const createMockTask = (overrides: Partial<Task> = {}): Task => ({
    id: '1',
    projectId: 'project-1',
    title: 'Test Task',
    description: 'Test description',
    timeNeeded: 30,
    difficulty: 3,
    completed: false,
    createdAt: '2024-01-01T00:00:00.000Z',
    ...overrides
  });

  beforeEach(() => {
    mockStorage = {
      get: jest.fn(),
      set: jest.fn(),
      remove: jest.fn(),
      clear: jest.fn()
    };
    repository = new LocalStorageTaskRepository(mockStorage);
  });

  describe('findAll', () => {
    it('should return empty array when no tasks exist', async () => {
      mockStorage.get.mockReturnValue(null);

      const result = await repository.findAll();

      expect(result).toEqual([]);
    });

    it('should return all tasks', async () => {
      const tasks = [createMockTask({ id: '1' }), createMockTask({ id: '2' })];
      mockStorage.get.mockReturnValue(tasks);

      const result = await repository.findAll();

      expect(result).toEqual(tasks);
    });
  });

  describe('findByProjectId', () => {
    it('should return empty array when no tasks for project', async () => {
      mockStorage.get.mockReturnValue([createMockTask({ projectId: 'other' })]);

      const result = await repository.findByProjectId('project-1');

      expect(result).toEqual([]);
    });

    it('should return only tasks for specified project', async () => {
      const tasks = [
        createMockTask({ id: '1', projectId: 'project-1' }),
        createMockTask({ id: '2', projectId: 'project-2' }),
        createMockTask({ id: '3', projectId: 'project-1' })
      ];
      mockStorage.get.mockReturnValue(tasks);

      const result = await repository.findByProjectId('project-1');

      expect(result).toHaveLength(2);
      expect(result.map(t => t.id)).toEqual(['1', '3']);
    });
  });

  describe('findById', () => {
    it('should return null when task not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should return task when found', async () => {
      const task = createMockTask();
      mockStorage.get.mockReturnValue([task]);

      const result = await repository.findById('1');

      expect(result).toEqual(task);
    });
  });

  describe('create', () => {
    it('should create a new task with generated id', async () => {
      mockStorage.get.mockReturnValue([]);
      const request: CreateTaskRequest = {
        projectId: 'project-1',
        title: 'New Task',
        description: 'Description',
        timeNeeded: 60,
        difficulty: 4
      };

      const result = await repository.create(request);

      expect(result.title).toBe('New Task');
      expect(result.projectId).toBe('project-1');
      expect(result.timeNeeded).toBe(60);
      expect(result.difficulty).toBe(4);
      expect(result.completed).toBe(false);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
    });

    it('should create a task with sprintId', async () => {
      mockStorage.get.mockReturnValue([]);
      const request: CreateTaskRequest = {
        projectId: 'project-1',
        title: 'Sprint Task',
        timeNeeded: 30,
        difficulty: 2,
        sprintId: 'sprint-1'
      };

      const result = await repository.create(request);

      expect(result.sprintId).toBe('sprint-1');
    });

    it('should create a task with null sprintId when not provided', async () => {
      mockStorage.get.mockReturnValue([]);
      const request: CreateTaskRequest = {
        projectId: 'project-1',
        title: 'Backlog Task',
        timeNeeded: 30,
        difficulty: 2
      };

      const result = await repository.create(request);

      expect(result.sprintId).toBeNull();
    });

    it('should add task to existing tasks', async () => {
      const existingTask = createMockTask();
      mockStorage.get.mockReturnValue([existingTask]);

      const result = await repository.create({
        projectId: 'project-1',
        title: 'New Task',
        timeNeeded: 30,
        difficulty: 2
      });

      expect(mockStorage.set).toHaveBeenCalledWith('tasks', [existingTask, result]);
    });
  });

  describe('update', () => {
    it('should return null when task not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.update('nonexistent', { title: 'Updated' });

      expect(result).toBeNull();
    });

    it('should update only specified fields', async () => {
      const task = createMockTask();
      mockStorage.get.mockReturnValue([task]);

      const result = await repository.update('1', { title: 'Updated Title', completed: true });

      expect(result?.title).toBe('Updated Title');
      expect(result?.completed).toBe(true);
      expect(result?.difficulty).toBe(3);
      expect(result?.timeNeeded).toBe(30);
    });

    it('should update all fields when provided', async () => {
      const task = createMockTask();
      mockStorage.get.mockReturnValue([task]);

      const result = await repository.update('1', {
        title: 'Updated',
        description: 'New desc',
        timeNeeded: 120,
        difficulty: 5,
        completed: true
      });

      expect(result?.title).toBe('Updated');
      expect(result?.description).toBe('New desc');
      expect(result?.timeNeeded).toBe(120);
      expect(result?.difficulty).toBe(5);
      expect(result?.completed).toBe(true);
    });

    it('should update sprintId', async () => {
      const task = createMockTask();
      mockStorage.get.mockReturnValue([task]);

      const result = await repository.update('1', { sprintId: 'sprint-1' });

      expect(result?.sprintId).toBe('sprint-1');
    });

    it('should set sprintId to null', async () => {
      const task = createMockTask({ sprintId: 'sprint-1' } as any);
      mockStorage.get.mockReturnValue([task]);

      const result = await repository.update('1', { sprintId: null });

      expect(result?.sprintId).toBeNull();
    });
  });

  describe('delete', () => {
    it('should return false when task not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.delete('nonexistent');

      expect(result).toBe(false);
    });

    it('should delete task and return true', async () => {
      const task = createMockTask();
      mockStorage.get.mockReturnValue([task]);

      const result = await repository.delete('1');

      expect(result).toBe(true);
      expect(mockStorage.set).toHaveBeenCalledWith('tasks', []);
    });
  });

  describe('findBySprintId', () => {
    it('should return empty array when no tasks for sprint', async () => {
      mockStorage.get.mockReturnValue([createMockTask({ sprintId: 'other-sprint' })]);

      const result = await repository.findBySprintId('sprint-1');

      expect(result).toEqual([]);
    });

    it('should return only tasks for specified sprint', async () => {
      const tasks = [
        createMockTask({ id: '1', sprintId: 'sprint-1' }),
        createMockTask({ id: '2', sprintId: 'sprint-2' }),
        createMockTask({ id: '3', sprintId: 'sprint-1' })
      ];
      mockStorage.get.mockReturnValue(tasks);

      const result = await repository.findBySprintId('sprint-1');

      expect(result).toHaveLength(2);
      expect(result.map(t => t.id)).toEqual(['1', '3']);
    });
  });

  describe('deleteByProjectId', () => {
    it('should return 0 when no tasks for project', async () => {
      mockStorage.get.mockReturnValue([createMockTask({ projectId: 'other' })]);

      const result = await repository.deleteByProjectId('project-1');

      expect(result).toBe(0);
      expect(mockStorage.set).not.toHaveBeenCalled();
    });

    it('should delete all tasks for project and return count', async () => {
      const tasks = [
        createMockTask({ id: '1', projectId: 'project-1' }),
        createMockTask({ id: '2', projectId: 'project-2' }),
        createMockTask({ id: '3', projectId: 'project-1' })
      ];
      mockStorage.get.mockReturnValue(tasks);

      const result = await repository.deleteByProjectId('project-1');

      expect(result).toBe(2);
      expect(mockStorage.set).toHaveBeenCalledWith('tasks', [tasks[1]]);
    });
  });
});
