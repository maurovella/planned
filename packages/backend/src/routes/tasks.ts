import { Router, Request, Response } from 'express';
import { CreateTaskRequest, UpdateTaskRequest, Difficulty, Impact } from '@task-tracker/shared';
import { ITaskRepository } from '../repositories/interfaces';
import { LocalStorageTaskRepository } from '../repositories/LocalStorageTaskRepository';

const VALID_DIFFICULTY_VALUES: Difficulty[] = [1, 2, 3, 4, 5];

function isValidTimeNeeded(value: unknown): boolean {
  return typeof value === 'number' && value > 0;
}

function isValidDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'number' && VALID_DIFFICULTY_VALUES.includes(value as Difficulty);
}

function isValidImpact(value: unknown): value is Impact {
  return typeof value === 'number' && VALID_DIFFICULTY_VALUES.includes(value as Impact);
}

export function createTaskRouter(
  taskRepository: ITaskRepository = new LocalStorageTaskRepository()
): Router {
  const router = Router();

  // GET /api/tasks - List all tasks (optionally filtered by projectId, sprintId, or backlog)
  router.get('/', async (req: Request, res: Response) => {
    try {
      const projectId = req.query.projectId as string | undefined;
      const sprintId = req.query.sprintId as string | undefined;
      const backlog = req.query.backlog as string | undefined;
      let tasks;

      if (sprintId) {
        tasks = await taskRepository.findBySprintId(sprintId);
      } else if (projectId) {
        tasks = await taskRepository.findByProjectId(projectId);
        if (backlog === 'true') {
          tasks = tasks.filter(t => !t.sprintId);
        }
      } else {
        tasks = await taskRepository.findAll();
      }
      res.json({ data: tasks });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch tasks' });
    }
  });

  // GET /api/tasks/:id - Get a single task
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const task = await taskRepository.findById(req.params.id);
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.json({ data: task });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch task' });
    }
  });

  // POST /api/tasks - Create a task
  router.post('/', async (req: Request, res: Response) => {
    try {
      const body = req.body as CreateTaskRequest;

      // Validate required fields
      if (!body.projectId || typeof body.projectId !== 'string') {
        return res.status(400).json({ error: 'projectId is required' });
      }
      if (!body.title || typeof body.title !== 'string') {
        return res.status(400).json({ error: 'title is required' });
      }
      if (!isValidTimeNeeded(body.timeNeeded)) {
        return res.status(400).json({ error: 'timeNeeded must be a positive number' });
      }
      if (!isValidDifficulty(body.difficulty)) {
        return res.status(400).json({ error: 'difficulty must be between 1 and 5' });
      }
      if (body.impact !== undefined && !isValidImpact(body.impact)) {
        return res.status(400).json({ error: 'impact must be between 1 and 5' });
      }

      // Validate optional sprintId
      if (body.sprintId !== undefined && body.sprintId !== null && typeof body.sprintId !== 'string') {
        return res.status(400).json({ error: 'sprintId must be a string or null' });
      }

      const task = await taskRepository.create({
        projectId: body.projectId,
        title: body.title.trim(),
        description: body.description?.trim(),
        timeNeeded: body.timeNeeded,
        difficulty: body.difficulty,
        impact: body.impact,
        sprintId: body.sprintId || null
      });
      res.status(201).json({ data: task });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create task' });
    }
  });

  // PUT /api/tasks/:id - Update a task
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const body = req.body as UpdateTaskRequest;
      const updates: UpdateTaskRequest = {};

      // Validate and collect updates
      if (body.title !== undefined) {
        if (typeof body.title !== 'string') {
          return res.status(400).json({ error: 'title must be a string' });
        }
        updates.title = body.title.trim();
      }
      if (body.description !== undefined) {
        if (typeof body.description !== 'string') {
          return res.status(400).json({ error: 'description must be a string' });
        }
        updates.description = body.description.trim();
      }
      if (body.timeNeeded !== undefined) {
        if (!isValidTimeNeeded(body.timeNeeded)) {
          return res.status(400).json({ error: 'timeNeeded must be a positive number' });
        }
        updates.timeNeeded = body.timeNeeded;
      }
      if (body.difficulty !== undefined) {
        if (!isValidDifficulty(body.difficulty)) {
          return res.status(400).json({ error: 'difficulty must be between 1 and 5' });
        }
        updates.difficulty = body.difficulty;
      }
      if (body.impact !== undefined) {
        if (body.impact !== null && !isValidImpact(body.impact)) {
          return res.status(400).json({ error: 'impact must be between 1 and 5, or null' });
        }
        updates.impact = body.impact;
      }
      if (body.completed !== undefined) {
        if (typeof body.completed !== 'boolean') {
          return res.status(400).json({ error: 'completed must be a boolean' });
        }
        updates.completed = body.completed;
      }
      if (body.sprintId !== undefined) {
        if (body.sprintId !== null && typeof body.sprintId !== 'string') {
          return res.status(400).json({ error: 'sprintId must be a string or null' });
        }
        updates.sprintId = body.sprintId;
      }
      if (body.actualTime !== undefined) {
        if (body.actualTime !== null && (typeof body.actualTime !== 'number' || body.actualTime < 0)) {
          return res.status(400).json({ error: 'actualTime must be a non-negative number or null' });
        }
        updates.actualTime = body.actualTime;
      }
      if (body.actualDifficulty !== undefined) {
        if (body.actualDifficulty !== null && !isValidDifficulty(body.actualDifficulty)) {
          return res.status(400).json({ error: 'actualDifficulty must be between 1 and 5, or null' });
        }
        updates.actualDifficulty = body.actualDifficulty;
      }
      if (body.completionComment !== undefined) {
        if (body.completionComment !== null && typeof body.completionComment !== 'string') {
          return res.status(400).json({ error: 'completionComment must be a string or null' });
        }
        updates.completionComment = body.completionComment !== null ? body.completionComment.trim() : null;
      }

      const task = await taskRepository.update(req.params.id, updates);
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.json({ data: task });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update task' });
    }
  });

  // DELETE /api/tasks/:id - Delete a task
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await taskRepository.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete task' });
    }
  });

  return router;
}
