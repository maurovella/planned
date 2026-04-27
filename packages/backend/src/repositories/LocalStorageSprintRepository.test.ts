import { LocalStorageSprintRepository } from './LocalStorageSprintRepository';
import { StorageService } from '../services/storage';
import { Sprint, CreateSprintRequest } from '@task-tracker/shared';

describe('LocalStorageSprintRepository', () => {
  let repository: LocalStorageSprintRepository;
  let mockStorage: jest.Mocked<StorageService>;

  const createMockSprint = (overrides: Partial<Sprint> = {}): Sprint => ({
    id: '1',
    projectId: 'project-1',
    name: 'Sprint 1',
    startDate: '2024-01-01',
    endDate: '2024-01-14',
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
    repository = new LocalStorageSprintRepository(mockStorage);
  });

  describe('findAll', () => {
    it('should return empty array when no sprints exist', async () => {
      mockStorage.get.mockReturnValue(null);

      const result = await repository.findAll();

      expect(result).toEqual([]);
    });

    it('should return all sprints', async () => {
      const sprints = [createMockSprint({ id: '1' }), createMockSprint({ id: '2' })];
      mockStorage.get.mockReturnValue(sprints);

      const result = await repository.findAll();

      expect(result).toEqual(sprints);
    });
  });

  describe('findByProjectId', () => {
    it('should return empty array when no sprints for project', async () => {
      mockStorage.get.mockReturnValue([createMockSprint({ projectId: 'other' })]);

      const result = await repository.findByProjectId('project-1');

      expect(result).toEqual([]);
    });

    it('should return only sprints for specified project', async () => {
      const sprints = [
        createMockSprint({ id: '1', projectId: 'project-1' }),
        createMockSprint({ id: '2', projectId: 'project-2' }),
        createMockSprint({ id: '3', projectId: 'project-1' })
      ];
      mockStorage.get.mockReturnValue(sprints);

      const result = await repository.findByProjectId('project-1');

      expect(result).toHaveLength(2);
      expect(result.map(s => s.id)).toEqual(['1', '3']);
    });
  });

  describe('findById', () => {
    it('should return null when sprint not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should return sprint when found', async () => {
      const sprint = createMockSprint();
      mockStorage.get.mockReturnValue([sprint]);

      const result = await repository.findById('1');

      expect(result).toEqual(sprint);
    });
  });

  describe('create', () => {
    it('should create a new sprint with generated id', async () => {
      mockStorage.get.mockReturnValue([]);
      const request: CreateSprintRequest = {
        projectId: 'project-1',
        name: 'Sprint 1',
        startDate: '2024-01-01',
        endDate: '2024-01-14'
      };

      const result = await repository.create(request);

      expect(result.name).toBe('Sprint 1');
      expect(result.projectId).toBe('project-1');
      expect(result.startDate).toBe('2024-01-01');
      expect(result.endDate).toBe('2024-01-14');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
    });

    it('should add sprint to existing sprints', async () => {
      const existingSprint = createMockSprint();
      mockStorage.get.mockReturnValue([existingSprint]);

      const result = await repository.create({
        projectId: 'project-1',
        name: 'Sprint 2',
        startDate: '2024-01-15',
        endDate: '2024-01-28'
      });

      expect(mockStorage.set).toHaveBeenCalledWith('sprints', [existingSprint, result]);
    });
  });

  describe('update', () => {
    it('should return null when sprint not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.update('nonexistent', { name: 'Updated' });

      expect(result).toBeNull();
    });

    it('should update only specified fields', async () => {
      const sprint = createMockSprint();
      mockStorage.get.mockReturnValue([sprint]);

      const result = await repository.update('1', { name: 'Updated Sprint' });

      expect(result?.name).toBe('Updated Sprint');
      expect(result?.startDate).toBe('2024-01-01');
      expect(result?.endDate).toBe('2024-01-14');
    });

    it('should update all fields when provided', async () => {
      const sprint = createMockSprint();
      mockStorage.get.mockReturnValue([sprint]);

      const result = await repository.update('1', {
        name: 'Updated',
        startDate: '2024-02-01',
        endDate: '2024-02-14'
      });

      expect(result?.name).toBe('Updated');
      expect(result?.startDate).toBe('2024-02-01');
      expect(result?.endDate).toBe('2024-02-14');
    });
  });

  describe('delete', () => {
    it('should return false when sprint not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.delete('nonexistent');

      expect(result).toBe(false);
    });

    it('should delete sprint and return true', async () => {
      const sprint = createMockSprint();
      mockStorage.get.mockReturnValue([sprint]);

      const result = await repository.delete('1');

      expect(result).toBe(true);
      expect(mockStorage.set).toHaveBeenCalledWith('sprints', []);
    });
  });

  describe('deleteByProjectId', () => {
    it('should return 0 when no sprints for project', async () => {
      mockStorage.get.mockReturnValue([createMockSprint({ projectId: 'other' })]);

      const result = await repository.deleteByProjectId('project-1');

      expect(result).toBe(0);
      expect(mockStorage.set).not.toHaveBeenCalled();
    });

    it('should delete all sprints for project and return count', async () => {
      const sprints = [
        createMockSprint({ id: '1', projectId: 'project-1' }),
        createMockSprint({ id: '2', projectId: 'project-2' }),
        createMockSprint({ id: '3', projectId: 'project-1' })
      ];
      mockStorage.get.mockReturnValue(sprints);

      const result = await repository.deleteByProjectId('project-1');

      expect(result).toBe(2);
      expect(mockStorage.set).toHaveBeenCalledWith('sprints', [sprints[1]]);
    });
  });
});
