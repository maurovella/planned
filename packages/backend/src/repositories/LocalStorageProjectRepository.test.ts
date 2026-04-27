import { LocalStorageProjectRepository } from './LocalStorageProjectRepository';
import { StorageService } from '../services/storage';
import { Project } from '@task-tracker/shared';

describe('LocalStorageProjectRepository', () => {
  let repository: LocalStorageProjectRepository;
  let mockStorage: jest.Mocked<StorageService>;

  beforeEach(() => {
    mockStorage = {
      get: jest.fn(),
      set: jest.fn(),
      remove: jest.fn(),
      clear: jest.fn()
    };
    repository = new LocalStorageProjectRepository(mockStorage);
  });

  describe('findAll', () => {
    it('should return empty array when no projects exist', async () => {
      mockStorage.get.mockReturnValue(null);

      const result = await repository.findAll();

      expect(result).toEqual([]);
      expect(mockStorage.get).toHaveBeenCalledWith('projects');
    });

    it('should return all projects', async () => {
      const projects: Project[] = [
        { id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' },
        { id: '2', name: 'Project 2', createdAt: '2024-01-02T00:00:00.000Z' }
      ];
      mockStorage.get.mockReturnValue(projects);

      const result = await repository.findAll();

      expect(result).toEqual(projects);
    });
  });

  describe('findById', () => {
    it('should return null when project not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should return project when found', async () => {
      const projects: Project[] = [
        { id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' }
      ];
      mockStorage.get.mockReturnValue(projects);

      const result = await repository.findById('1');

      expect(result).toEqual(projects[0]);
    });
  });

  describe('create', () => {
    it('should create a new project with generated id', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.create({ name: 'New Project' });

      expect(result.name).toBe('New Project');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(mockStorage.set).toHaveBeenCalledWith('projects', [result]);
    });

    it('should add project to existing projects', async () => {
      const existingProject: Project = { id: '1', name: 'Existing', createdAt: '2024-01-01T00:00:00.000Z' };
      mockStorage.get.mockReturnValue([existingProject]);

      const result = await repository.create({ name: 'New Project' });

      expect(mockStorage.set).toHaveBeenCalledWith('projects', [existingProject, result]);
    });
  });

  describe('update', () => {
    it('should return null when project not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.update('nonexistent', { name: 'Updated' });

      expect(result).toBeNull();
      expect(mockStorage.set).not.toHaveBeenCalled();
    });

    it('should update existing project', async () => {
      const project: Project = { id: '1', name: 'Original', createdAt: '2024-01-01T00:00:00.000Z' };
      mockStorage.get.mockReturnValue([project]);

      const result = await repository.update('1', { name: 'Updated' });

      expect(result?.name).toBe('Updated');
      expect(result?.id).toBe('1');
      expect(result?.createdAt).toBe('2024-01-01T00:00:00.000Z');
      expect(mockStorage.set).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should return false when project not found', async () => {
      mockStorage.get.mockReturnValue([]);

      const result = await repository.delete('nonexistent');

      expect(result).toBe(false);
      expect(mockStorage.set).not.toHaveBeenCalled();
    });

    it('should delete existing project and return true', async () => {
      const project: Project = { id: '1', name: 'To Delete', createdAt: '2024-01-01T00:00:00.000Z' };
      mockStorage.get.mockReturnValue([project]);

      const result = await repository.delete('1');

      expect(result).toBe(true);
      expect(mockStorage.set).toHaveBeenCalledWith('projects', []);
    });

    it('should only delete the specified project', async () => {
      const project1: Project = { id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' };
      const project2: Project = { id: '2', name: 'Project 2', createdAt: '2024-01-02T00:00:00.000Z' };
      mockStorage.get.mockReturnValue([project1, project2]);

      const result = await repository.delete('1');

      expect(result).toBe(true);
      expect(mockStorage.set).toHaveBeenCalledWith('projects', [project2]);
    });
  });
});
