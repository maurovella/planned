import request from 'supertest';
import express from 'express';
import { createProjectRouter } from './projects';
import { IProjectRepository, ITaskRepository, ISprintRepository } from '../repositories/interfaces';
import { Project } from '@task-tracker/shared';

describe('Project Routes', () => {
  let app: express.Application;
  let mockProjectRepo: jest.Mocked<IProjectRepository>;
  let mockTaskRepo: jest.Mocked<ITaskRepository>;
  let mockSprintRepo: jest.Mocked<ISprintRepository>;

  const mockProject: Project = {
    id: '1',
    name: 'Test Project',
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
    mockProjectRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };

    mockTaskRepo = {
      findAll: jest.fn(),
      findByProjectId: jest.fn(),
      findBySprintId: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteByProjectId: jest.fn()
    };

    mockSprintRepo = {
      findAll: jest.fn(),
      findByProjectId: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteByProjectId: jest.fn()
    };

    app = express();
    app.use(express.json());
    app.use('/api/projects', createProjectRouter(mockProjectRepo, mockTaskRepo, mockSprintRepo));
  });

  describe('GET /api/projects', () => {
    it('should return all projects', async () => {
      mockProjectRepo.findAll.mockResolvedValue([mockProject]);

      const response = await request(app).get('/api/projects');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [mockProject] });
    });

    it('should return empty array when no projects', async () => {
      mockProjectRepo.findAll.mockResolvedValue([]);

      const response = await request(app).get('/api/projects');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [] });
    });

    it('should return 500 on error', async () => {
      mockProjectRepo.findAll.mockRejectedValue(new Error('DB error'));

      const response = await request(app).get('/api/projects');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch projects' });
    });
  });

  describe('GET /api/projects/:id', () => {
    it('should return project when found', async () => {
      mockProjectRepo.findById.mockResolvedValue(mockProject);

      const response = await request(app).get('/api/projects/1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: mockProject });
    });

    it('should return 404 when project not found', async () => {
      mockProjectRepo.findById.mockResolvedValue(null);

      const response = await request(app).get('/api/projects/999');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Project not found' });
    });

    it('should return 500 on error', async () => {
      mockProjectRepo.findById.mockRejectedValue(new Error('DB error'));

      const response = await request(app).get('/api/projects/1');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch project' });
    });
  });

  describe('POST /api/projects', () => {
    it('should create a new project', async () => {
      mockProjectRepo.create.mockResolvedValue(mockProject);

      const response = await request(app)
        .post('/api/projects')
        .send({ name: 'Test Project' });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ data: mockProject });
      expect(mockProjectRepo.create).toHaveBeenCalledWith({ name: 'Test Project' });
    });

    it('should trim whitespace from name', async () => {
      mockProjectRepo.create.mockResolvedValue(mockProject);

      await request(app)
        .post('/api/projects')
        .send({ name: '  Test Project  ' });

      expect(mockProjectRepo.create).toHaveBeenCalledWith({ name: 'Test Project' });
    });

    it('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/projects')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Name is required' });
    });

    it('should return 400 when name is not a string', async () => {
      const response = await request(app)
        .post('/api/projects')
        .send({ name: 123 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Name is required' });
    });

    it('should return 500 on error', async () => {
      mockProjectRepo.create.mockRejectedValue(new Error('DB error'));

      const response = await request(app)
        .post('/api/projects')
        .send({ name: 'Test' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to create project' });
    });
  });

  describe('PUT /api/projects/:id', () => {
    it('should update project', async () => {
      const updatedProject = { ...mockProject, name: 'Updated' };
      mockProjectRepo.update.mockResolvedValue(updatedProject);

      const response = await request(app)
        .put('/api/projects/1')
        .send({ name: 'Updated' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: updatedProject });
    });

    it('should return 404 when project not found', async () => {
      mockProjectRepo.update.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/projects/999')
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Project not found' });
    });

    it('should return 400 when name is missing', async () => {
      const response = await request(app)
        .put('/api/projects/1')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Name is required' });
    });

    it('should return 500 on error', async () => {
      mockProjectRepo.update.mockRejectedValue(new Error('DB error'));

      const response = await request(app)
        .put('/api/projects/1')
        .send({ name: 'Updated' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to update project' });
    });
  });

  describe('DELETE /api/projects/:id', () => {
    it('should delete project and associated tasks and sprints', async () => {
      mockProjectRepo.delete.mockResolvedValue(true);
      mockTaskRepo.deleteByProjectId.mockResolvedValue(2);
      mockSprintRepo.deleteByProjectId.mockResolvedValue(1);

      const response = await request(app).delete('/api/projects/1');

      expect(response.status).toBe(204);
      expect(mockProjectRepo.delete).toHaveBeenCalledWith('1');
      expect(mockTaskRepo.deleteByProjectId).toHaveBeenCalledWith('1');
      expect(mockSprintRepo.deleteByProjectId).toHaveBeenCalledWith('1');
    });

    it('should return 404 when project not found', async () => {
      mockProjectRepo.delete.mockResolvedValue(false);

      const response = await request(app).delete('/api/projects/999');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Project not found' });
    });

    it('should return 500 on error', async () => {
      mockProjectRepo.delete.mockRejectedValue(new Error('DB error'));

      const response = await request(app).delete('/api/projects/1');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to delete project' });
    });
  });
});
