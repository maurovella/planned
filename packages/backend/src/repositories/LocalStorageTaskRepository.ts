import { v4 as uuidv4 } from 'uuid';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '@task-tracker/shared';
import { ITaskRepository } from './interfaces';
import { StorageService, storageService } from '../services/storage';

const TASKS_KEY = 'tasks';

export class LocalStorageTaskRepository implements ITaskRepository {
  private storage: StorageService;

  constructor(storage: StorageService = storageService) {
    this.storage = storage;
  }

  private getTasks(): Task[] {
    return this.storage.get<Task[]>(TASKS_KEY) || [];
  }

  private saveTasks(tasks: Task[]): void {
    this.storage.set(TASKS_KEY, tasks);
  }

  async findAll(): Promise<Task[]> {
    return this.getTasks();
  }

  async findByProjectId(projectId: string): Promise<Task[]> {
    const tasks = this.getTasks();
    return tasks.filter(t => t.projectId === projectId);
  }

  async findById(id: string): Promise<Task | null> {
    const tasks = this.getTasks();
    return tasks.find(t => t.id === id) || null;
  }

  async findBySprintId(sprintId: string): Promise<Task[]> {
    const tasks = this.getTasks();
    return tasks.filter(t => t.sprintId === sprintId);
  }

  async create(data: CreateTaskRequest): Promise<Task> {
    const tasks = this.getTasks();
    const newTask: Task = {
      id: uuidv4(),
      projectId: data.projectId,
      title: data.title,
      description: data.description,
      timeNeeded: data.timeNeeded,
      difficulty: data.difficulty,
      impact: data.impact,
      completed: false,
      sprintId: data.sprintId || null,
      createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    this.saveTasks(tasks);
    return newTask;
  }

  async update(id: string, data: UpdateTaskRequest): Promise<Task | null> {
    const tasks = this.getTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) {
      return null;
    }
    tasks[index] = {
      ...tasks[index],
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.timeNeeded !== undefined && { timeNeeded: data.timeNeeded }),
      ...(data.difficulty !== undefined && { difficulty: data.difficulty }),
      ...(data.completed !== undefined && { completed: data.completed }),
      ...(data.impact !== undefined && { impact: data.impact ?? undefined }),
      ...(data.sprintId !== undefined && { sprintId: data.sprintId }),
      ...(data.actualTime !== undefined && { actualTime: data.actualTime ?? undefined }),
      ...(data.actualDifficulty !== undefined && { actualDifficulty: data.actualDifficulty ?? undefined }),
      ...(data.completionComment !== undefined && { completionComment: data.completionComment ?? undefined })
    };
    this.saveTasks(tasks);
    return tasks[index];
  }

  async delete(id: string): Promise<boolean> {
    const tasks = this.getTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) {
      return false;
    }
    tasks.splice(index, 1);
    this.saveTasks(tasks);
    return true;
  }

  async deleteByProjectId(projectId: string): Promise<number> {
    const tasks = this.getTasks();
    const originalLength = tasks.length;
    const filteredTasks = tasks.filter(t => t.projectId !== projectId);
    const deletedCount = originalLength - filteredTasks.length;
    if (deletedCount > 0) {
      this.saveTasks(filteredTasks);
    }
    return deletedCount;
  }
}
