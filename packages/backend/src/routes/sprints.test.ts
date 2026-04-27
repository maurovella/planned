import request from 'supertest';
import express from 'express';
import { createSprintRouter } from './sprints';
import { ISprintRepository, ITaskRepository } from '../repositories/interfaces';
import { Sprint, Task } from '@task-tracker/shared';

describe('Sprint Routes', () => {
  let app: express.Application;
  let mockSprintRepo: jest.Mocked<ISprintRepository>;
  let mockTaskRepo: jest.Mocked<ITaskRepository>;

  const mockSprint: Sprint = {
    id: '1',
    projectId: 'project-1',
    name: 'Sprint 1',
    startDate: '2024-01-01',
    endDate: '2024-01-14',
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  const mockTask: Task = {
    id: 'task-1',
    projectId: 'project-1',
    title: 'Test Task',
    timeNeeded: 60,
    difficulty: 3,
    completed: false,
    sprintId: '1',
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
    mockSprintRepo = {
      findAll: jest.fn(),
      findByProjectId: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteByProjectId: jest.fn()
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

    app = express();
    app.use(express.json());
    app.use('/api/sprints', createSprintRouter(mockSprintRepo, mockTaskRepo));
  });

  describe('GET /api/sprints', () => {
    it('should return all sprints', async () => {
      mockSprintRepo.findAll.mockResolvedValue([mockSprint]);

      const response = await request(app).get('/api/sprints');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [mockSprint] });
    });

    it('should filter by projectId when provided', async () => {
      mockSprintRepo.findByProjectId.mockResolvedValue([mockSprint]);

      const response = await request(app).get('/api/sprints?projectId=project-1');

      expect(response.status).toBe(200);
      expect(mockSprintRepo.findByProjectId).toHaveBeenCalledWith('project-1');
    });

    it('should return 500 on error', async () => {
      mockSprintRepo.findAll.mockRejectedValue(new Error('DB error'));

      const response = await request(app).get('/api/sprints');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch sprints' });
    });
  });

  describe('GET /api/sprints/:id', () => {
    it('should return sprint when found', async () => {
      mockSprintRepo.findById.mockResolvedValue(mockSprint);

      const response = await request(app).get('/api/sprints/1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: mockSprint });
    });

    it('should return 404 when sprint not found', async () => {
      mockSprintRepo.findById.mockResolvedValue(null);

      const response = await request(app).get('/api/sprints/999');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Sprint not found' });
    });

    it('should return 500 on error', async () => {
      mockSprintRepo.findById.mockRejectedValue(new Error('DB error'));

      const response = await request(app).get('/api/sprints/1');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch sprint' });
    });
  });

  describe('POST /api/sprints', () => {
    const validRequest = {
      projectId: 'project-1',
      name: 'Sprint 1',
      startDate: '2024-01-01',
      endDate: '2024-01-14'
    };

    it('should create a new sprint', async () => {
      mockSprintRepo.create.mockResolvedValue(mockSprint);

      const response = await request(app)
        .post('/api/sprints')
        .send(validRequest);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ data: mockSprint });
    });

    it('should return 400 when projectId is missing', async () => {
      const response = await request(app)
        .post('/api/sprints')
        .send({ ...validRequest, projectId: undefined });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'projectId is required' });
    });

    it('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/sprints')
        .send({ ...validRequest, name: undefined });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'name is required' });
    });

    it('should return 400 when startDate is invalid', async () => {
      const response = await request(app)
        .post('/api/sprints')
        .send({ ...validRequest, startDate: 'not-a-date' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'startDate must be a valid date' });
    });

    it('should return 400 when endDate is invalid', async () => {
      const response = await request(app)
        .post('/api/sprints')
        .send({ ...validRequest, endDate: 'not-a-date' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'endDate must be a valid date' });
    });

    it('should return 400 when endDate is before startDate', async () => {
      const response = await request(app)
        .post('/api/sprints')
        .send({ ...validRequest, startDate: '2024-01-14', endDate: '2024-01-01' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'endDate must be on or after startDate' });
    });

    it('should return 500 on error', async () => {
      mockSprintRepo.create.mockRejectedValue(new Error('DB error'));

      const response = await request(app)
        .post('/api/sprints')
        .send(validRequest);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to create sprint' });
    });
  });

  describe('PUT /api/sprints/:id', () => {
    it('should update sprint', async () => {
      const updatedSprint = { ...mockSprint, name: 'Updated Sprint' };
      mockSprintRepo.update.mockResolvedValue(updatedSprint);

      const response = await request(app)
        .put('/api/sprints/1')
        .send({ name: 'Updated Sprint' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: updatedSprint });
    });

    it('should return 404 when sprint not found', async () => {
      mockSprintRepo.update.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/sprints/999')
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Sprint not found' });
    });

    it('should return 400 when name is not a string', async () => {
      const response = await request(app)
        .put('/api/sprints/1')
        .send({ name: 123 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'name must be a string' });
    });

    it('should return 400 when startDate is invalid', async () => {
      const response = await request(app)
        .put('/api/sprints/1')
        .send({ startDate: 'not-a-date' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'startDate must be a valid date' });
    });

    it('should return 400 when endDate is before startDate', async () => {
      const response = await request(app)
        .put('/api/sprints/1')
        .send({ startDate: '2024-01-14', endDate: '2024-01-01' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'endDate must be on or after startDate' });
    });

    it('should return 500 on error', async () => {
      mockSprintRepo.update.mockRejectedValue(new Error('DB error'));

      const response = await request(app)
        .put('/api/sprints/1')
        .send({ name: 'Updated' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to update sprint' });
    });
  });

  describe('DELETE /api/sprints/:id', () => {
    it('should delete sprint and unassign tasks', async () => {
      mockSprintRepo.findById.mockResolvedValue(mockSprint);
      mockTaskRepo.findBySprintId.mockResolvedValue([mockTask]);
      mockTaskRepo.update.mockResolvedValue({ ...mockTask, sprintId: null });
      mockSprintRepo.delete.mockResolvedValue(true);

      const response = await request(app).delete('/api/sprints/1');

      expect(response.status).toBe(204);
      expect(mockTaskRepo.update).toHaveBeenCalledWith('task-1', { sprintId: null });
      expect(mockSprintRepo.delete).toHaveBeenCalledWith('1');
    });

    it('should return 404 when sprint not found', async () => {
      mockSprintRepo.findById.mockResolvedValue(null);

      const response = await request(app).delete('/api/sprints/999');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Sprint not found' });
    });

    it('should return 500 on error', async () => {
      mockSprintRepo.findById.mockRejectedValue(new Error('DB error'));

      const response = await request(app).delete('/api/sprints/1');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to delete sprint' });
    });
  });
});
