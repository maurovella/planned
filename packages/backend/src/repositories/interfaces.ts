import { Project, Task, Sprint, CreateProjectRequest, UpdateProjectRequest, CreateTaskRequest, UpdateTaskRequest, CreateSprintRequest, UpdateSprintRequest } from '@task-tracker/shared';

export interface IProjectRepository {
  findAll(): Promise<Project[]>;
  findById(id: string): Promise<Project | null>;
  create(data: CreateProjectRequest): Promise<Project>;
  update(id: string, data: UpdateProjectRequest): Promise<Project | null>;
  delete(id: string): Promise<boolean>;
}

export interface ITaskRepository {
  findAll(): Promise<Task[]>;
  findByProjectId(projectId: string): Promise<Task[]>;
  findBySprintId(sprintId: string): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  create(data: CreateTaskRequest): Promise<Task>;
  update(id: string, data: UpdateTaskRequest): Promise<Task | null>;
  delete(id: string): Promise<boolean>;
  deleteByProjectId(projectId: string): Promise<number>;
}

export interface ISprintRepository {
  findAll(): Promise<Sprint[]>;
  findByProjectId(projectId: string): Promise<Sprint[]>;
  findById(id: string): Promise<Sprint | null>;
  create(data: CreateSprintRequest): Promise<Sprint>;
  update(id: string, data: UpdateSprintRequest): Promise<Sprint | null>;
  delete(id: string): Promise<boolean>;
  deleteByProjectId(projectId: string): Promise<number>;
}
