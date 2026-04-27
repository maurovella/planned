import request from 'supertest';
import express from 'express';
import { createTaskRouter } from './tasks';
import { ITaskRepository } from '../repositories/interfaces';
import { Task, CreateTaskRequest } from '@task-tracker/shared';

describe('Task Routes', () => {
  let app: express.Application;
  let mockTaskRepo: jest.Mocked<ITaskRepository>;

  const mockTask: Task = {
    id: '1',
    projectId: 'project-1',
    title: 'Test Task',
    description: 'Test description',
    timeNeeded: 60,
    difficulty: 3,
    completed: false,
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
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
    app.use('/api/tasks', createTaskRouter(mockTaskRepo));
  });

  describe('GET /api/tasks', () => {
    it('should return all tasks', async () => {
      mockTaskRepo.findAll.mockResolvedValue([mockTask]);

      const response = await request(app).get('/api/tasks');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [mockTask] });
      expect(mockTaskRepo.findAll).toHaveBeenCalled();
    });

    it('should filter by projectId when provided', async () => {
      mockTaskRepo.findByProjectId.mockResolvedValue([mockTask]);

      const response = await request(app).get('/api/tasks?projectId=project-1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [mockTask] });
      expect(mockTaskRepo.findByProjectId).toHaveBeenCalledWith('project-1');
    });

    it('should filter by sprintId when provided', async () => {
      mockTaskRepo.findBySprintId.mockResolvedValue([mockTask]);

      const response = await request(app).get('/api/tasks?sprintId=sprint-1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [mockTask] });
      expect(mockTaskRepo.findBySprintId).toHaveBeenCalledWith('sprint-1');
    });

    it('should filter backlog tasks when backlog=true', async () => {
      const backlogTask = { ...mockTask, sprintId: null };
      const sprintTask = { ...mockTask, id: '2', sprintId: 'sprint-1' };
      mockTaskRepo.findByProjectId.mockResolvedValue([backlogTask, sprintTask]);

      const response = await request(app).get('/api/tasks?projectId=project-1&backlog=true');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
    });

    it('should return 500 on error', async () => {
      mockTaskRepo.findAll.mockRejectedValue(new Error('DB error'));

      const response = await request(app).get('/api/tasks');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch tasks' });
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('should return task when found', async () => {
      mockTaskRepo.findById.mockResolvedValue(mockTask);

      const response = await request(app).get('/api/tasks/1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: mockTask });
    });

    it('should return 404 when task not found', async () => {
      mockTaskRepo.findById.mockResolvedValue(null);

      const response = await request(app).get('/api/tasks/999');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Task not found' });
    });

    it('should return 500 on error', async () => {
      mockTaskRepo.findById.mockRejectedValue(new Error('DB error'));

      const response = await request(app).get('/api/tasks/1');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch task' });
    });
  });

  describe('POST /api/tasks', () => {
    const validRequest: CreateTaskRequest = {
      projectId: 'project-1',
      title: 'New Task',
      description: 'Description',
      timeNeeded: 60,
      difficulty: 3
    };

    it('should create a new task', async () => {
      mockTaskRepo.create.mockResolvedValue(mockTask);

      const response = await request(app)
        .post('/api/tasks')
        .send(validRequest);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ data: mockTask });
    });

    it('should return 400 when projectId is missing', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ ...validRequest, projectId: undefined });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'projectId is required' });
    });

    it('should return 400 when title is missing', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ ...validRequest, title: undefined });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'title is required' });
    });

    it('should return 400 when timeNeeded is invalid', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ ...validRequest, timeNeeded: 25 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'timeNeeded must be one of: 15, 30, 45, 60, 90, 120, 180, 240' });
    });

    it('should return 400 when difficulty is invalid', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ ...validRequest, difficulty: 6 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'difficulty must be between 1 and 5' });
    });

    it('should accept optional sprintId', async () => {
      mockTaskRepo.create.mockResolvedValue({ ...mockTask, sprintId: 'sprint-1' });

      const response = await request(app)
        .post('/api/tasks')
        .send({ ...validRequest, sprintId: 'sprint-1' });

      expect(response.status).toBe(201);
    });

    it('should return 400 when sprintId is invalid type', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ ...validRequest, sprintId: 123 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'sprintId must be a string or null' });
    });

    it('should return 500 on error', async () => {
      mockTaskRepo.create.mockRejectedValue(new Error('DB error'));

      const response = await request(app)
        .post('/api/tasks')
        .send(validRequest);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to create task' });
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update task', async () => {
      const updatedTask = { ...mockTask, title: 'Updated', completed: true };
      mockTaskRepo.update.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/1')
        .send({ title: 'Updated', completed: true });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: updatedTask });
    });

    it('should return 404 when task not found', async () => {
      mockTaskRepo.update.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/tasks/999')
        .send({ title: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Task not found' });
    });

    it('should return 400 when title is not a string', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ title: 123 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'title must be a string' });
    });

    it('should return 400 when description is not a string', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ description: 123 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'description must be a string' });
    });

    it('should return 400 when timeNeeded is invalid', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ timeNeeded: 25 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'timeNeeded must be one of: 15, 30, 45, 60, 90, 120, 180, 240' });
    });

    it('should return 400 when difficulty is invalid', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ difficulty: 0 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'difficulty must be between 1 and 5' });
    });

    it('should return 400 when completed is not a boolean', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ completed: 'yes' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'completed must be a boolean' });
    });

    it('should accept sprintId update', async () => {
      const updatedTask = { ...mockTask, sprintId: 'sprint-1' };
      mockTaskRepo.update.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/1')
        .send({ sprintId: 'sprint-1' });

      expect(response.status).toBe(200);
      expect(mockTaskRepo.update).toHaveBeenCalledWith('1', { sprintId: 'sprint-1' });
    });

    it('should accept null sprintId', async () => {
      const updatedTask = { ...mockTask, sprintId: null };
      mockTaskRepo.update.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/1')
        .send({ sprintId: null });

      expect(response.status).toBe(200);
      expect(mockTaskRepo.update).toHaveBeenCalledWith('1', { sprintId: null });
    });

    it('should return 400 when sprintId is invalid type', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ sprintId: 123 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'sprintId must be a string or null' });
    });

    it('should return 500 on error', async () => {
      mockTaskRepo.update.mockRejectedValue(new Error('DB error'));

      const response = await request(app)
        .put('/api/tasks/1')
        .send({ title: 'Updated' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to update task' });
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete task', async () => {
      mockTaskRepo.delete.mockResolvedValue(true);

      const response = await request(app).delete('/api/tasks/1');

      expect(response.status).toBe(204);
      expect(mockTaskRepo.delete).toHaveBeenCalledWith('1');
    });

    it('should return 404 when task not found', async () => {
      mockTaskRepo.delete.mockResolvedValue(false);

      const response = await request(app).delete('/api/tasks/999');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Task not found' });
    });

    it('should return 500 on error', async () => {
      mockTaskRepo.delete.mockRejectedValue(new Error('DB error'));

      const response = await request(app).delete('/api/tasks/1');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to delete task' });
    });
  });
});
