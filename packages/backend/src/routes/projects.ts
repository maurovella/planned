import { Router, Request, Response } from 'express';
import { CreateProjectRequest, UpdateProjectRequest } from '@task-tracker/shared';
import { IProjectRepository, ITaskRepository, ISprintRepository } from '../repositories/interfaces';
import { LocalStorageProjectRepository } from '../repositories/LocalStorageProjectRepository';
import { LocalStorageTaskRepository } from '../repositories/LocalStorageTaskRepository';
import { LocalStorageSprintRepository } from '../repositories/LocalStorageSprintRepository';

export function createProjectRouter(
  projectRepository: IProjectRepository = new LocalStorageProjectRepository(),
  taskRepository: ITaskRepository = new LocalStorageTaskRepository(),
  sprintRepository: ISprintRepository = new LocalStorageSprintRepository()
): Router {
  const router = Router();

  // GET /api/projects - List all projects
  router.get('/', async (_req: Request, res: Response) => {
    try {
      const projects = await projectRepository.findAll();
      res.json({ data: projects });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch projects' });
    }
  });

  // GET /api/projects/:id - Get a single project
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const project = await projectRepository.findById(req.params.id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json({ data: project });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch project' });
    }
  });

  // POST /api/projects - Create a project
  router.post('/', async (req: Request, res: Response) => {
    try {
      const body = req.body as CreateProjectRequest;
      if (!body.name || typeof body.name !== 'string') {
        return res.status(400).json({ error: 'Name is required' });
      }
      const project = await projectRepository.create({ name: body.name.trim() });
      res.status(201).json({ data: project });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create project' });
    }
  });

  // PUT /api/projects/:id - Update a project
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const body = req.body as UpdateProjectRequest;
      if (!body.name || typeof body.name !== 'string') {
        return res.status(400).json({ error: 'Name is required' });
      }
      const project = await projectRepository.update(req.params.id, { name: body.name.trim() });
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json({ data: project });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update project' });
    }
  });

  // DELETE /api/projects/:id - Delete a project
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await projectRepository.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Project not found' });
      }
      // Also delete associated tasks and sprints
      await taskRepository.deleteByProjectId(req.params.id);
      await sprintRepository.deleteByProjectId(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete project' });
    }
  });

  return router;
}
