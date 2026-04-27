import { Router, Request, Response } from 'express';
import { CreateSprintRequest, UpdateSprintRequest } from '@task-tracker/shared';
import { ISprintRepository, ITaskRepository } from '../repositories/interfaces';
import { LocalStorageSprintRepository } from '../repositories/LocalStorageSprintRepository';
import { LocalStorageTaskRepository } from '../repositories/LocalStorageTaskRepository';

function isValidDateString(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
}

export function createSprintRouter(
  sprintRepository: ISprintRepository = new LocalStorageSprintRepository(),
  taskRepository: ITaskRepository = new LocalStorageTaskRepository()
): Router {
  const router = Router();

  // GET /api/sprints - List all sprints (optionally filtered by projectId)
  router.get('/', async (req: Request, res: Response) => {
    try {
      const projectId = req.query.projectId as string | undefined;
      let sprints;
      if (projectId) {
        sprints = await sprintRepository.findByProjectId(projectId);
      } else {
        sprints = await sprintRepository.findAll();
      }
      res.json({ data: sprints });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch sprints' });
    }
  });

  // GET /api/sprints/:id - Get a single sprint
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const sprint = await sprintRepository.findById(req.params.id);
      if (!sprint) {
        return res.status(404).json({ error: 'Sprint not found' });
      }
      res.json({ data: sprint });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch sprint' });
    }
  });

  // POST /api/sprints - Create a sprint
  router.post('/', async (req: Request, res: Response) => {
    try {
      const body = req.body as CreateSprintRequest;

      if (!body.projectId || typeof body.projectId !== 'string') {
        return res.status(400).json({ error: 'projectId is required' });
      }
      if (!body.name || typeof body.name !== 'string') {
        return res.status(400).json({ error: 'name is required' });
      }
      if (!isValidDateString(body.startDate)) {
        return res.status(400).json({ error: 'startDate must be a valid date' });
      }
      if (!isValidDateString(body.endDate)) {
        return res.status(400).json({ error: 'endDate must be a valid date' });
      }
      if (new Date(body.endDate) < new Date(body.startDate)) {
        return res.status(400).json({ error: 'endDate must be on or after startDate' });
      }

      const sprint = await sprintRepository.create({
        projectId: body.projectId,
        name: body.name.trim(),
        startDate: body.startDate,
        endDate: body.endDate
      });
      res.status(201).json({ data: sprint });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create sprint' });
    }
  });

  // PUT /api/sprints/:id - Update a sprint
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const body = req.body as UpdateSprintRequest;
      const updates: UpdateSprintRequest = {};

      if (body.name !== undefined) {
        if (typeof body.name !== 'string') {
          return res.status(400).json({ error: 'name must be a string' });
        }
        updates.name = body.name.trim();
      }
      if (body.startDate !== undefined) {
        if (!isValidDateString(body.startDate)) {
          return res.status(400).json({ error: 'startDate must be a valid date' });
        }
        updates.startDate = body.startDate;
      }
      if (body.endDate !== undefined) {
        if (!isValidDateString(body.endDate)) {
          return res.status(400).json({ error: 'endDate must be a valid date' });
        }
        updates.endDate = body.endDate;
      }

      // Validate end >= start if both are being updated
      if (updates.startDate && updates.endDate) {
        if (new Date(updates.endDate) < new Date(updates.startDate)) {
          return res.status(400).json({ error: 'endDate must be on or after startDate' });
        }
      }

      const sprint = await sprintRepository.update(req.params.id, updates);
      if (!sprint) {
        return res.status(404).json({ error: 'Sprint not found' });
      }
      res.json({ data: sprint });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update sprint' });
    }
  });

  // DELETE /api/sprints/:id - Delete a sprint (unassigns tasks, doesn't delete them)
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const sprint = await sprintRepository.findById(req.params.id);
      if (!sprint) {
        return res.status(404).json({ error: 'Sprint not found' });
      }

      // Unassign tasks from this sprint
      const tasks = await taskRepository.findBySprintId(req.params.id);
      for (const task of tasks) {
        await taskRepository.update(task.id, { sprintId: null });
      }

      await sprintRepository.delete(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete sprint' });
    }
  });

  return router;
}
