import { v4 as uuidv4 } from 'uuid';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '@task-tracker/shared';
import { IProjectRepository } from './interfaces';
import { StorageService, storageService } from '../services/storage';

const PROJECTS_KEY = 'projects';

export class LocalStorageProjectRepository implements IProjectRepository {
  private storage: StorageService;

  constructor(storage: StorageService = storageService) {
    this.storage = storage;
  }

  private getProjects(): Project[] {
    return this.storage.get<Project[]>(PROJECTS_KEY) || [];
  }

  private saveProjects(projects: Project[]): void {
    this.storage.set(PROJECTS_KEY, projects);
  }

  async findAll(): Promise<Project[]> {
    return this.getProjects();
  }

  async findById(id: string): Promise<Project | null> {
    const projects = this.getProjects();
    return projects.find(p => p.id === id) || null;
  }

  async create(data: CreateProjectRequest): Promise<Project> {
    const projects = this.getProjects();
    const newProject: Project = {
      id: uuidv4(),
      name: data.name,
      createdAt: new Date().toISOString()
    };
    projects.push(newProject);
    this.saveProjects(projects);
    return newProject;
  }

  async update(id: string, data: UpdateProjectRequest): Promise<Project | null> {
    const projects = this.getProjects();
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) {
      return null;
    }
    projects[index] = {
      ...projects[index],
      name: data.name
    };
    this.saveProjects(projects);
    return projects[index];
  }

  async delete(id: string): Promise<boolean> {
    const projects = this.getProjects();
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) {
      return false;
    }
    projects.splice(index, 1);
    this.saveProjects(projects);
    return true;
  }
}
