import { v4 as uuidv4 } from 'uuid';
import { Sprint, CreateSprintRequest, UpdateSprintRequest } from '@task-tracker/shared';
import { ISprintRepository } from './interfaces';
import { StorageService, storageService } from '../services/storage';

const SPRINTS_KEY = 'sprints';

export class LocalStorageSprintRepository implements ISprintRepository {
  private storage: StorageService;

  constructor(storage: StorageService = storageService) {
    this.storage = storage;
  }

  private getSprints(): Sprint[] {
    return this.storage.get<Sprint[]>(SPRINTS_KEY) || [];
  }

  private saveSprints(sprints: Sprint[]): void {
    this.storage.set(SPRINTS_KEY, sprints);
  }

  async findAll(): Promise<Sprint[]> {
    return this.getSprints();
  }

  async findByProjectId(projectId: string): Promise<Sprint[]> {
    const sprints = this.getSprints();
    return sprints.filter(s => s.projectId === projectId);
  }

  async findById(id: string): Promise<Sprint | null> {
    const sprints = this.getSprints();
    return sprints.find(s => s.id === id) || null;
  }

  async create(data: CreateSprintRequest): Promise<Sprint> {
    const sprints = this.getSprints();
    const newSprint: Sprint = {
      id: uuidv4(),
      projectId: data.projectId,
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate,
      createdAt: new Date().toISOString()
    };
    sprints.push(newSprint);
    this.saveSprints(sprints);
    return newSprint;
  }

  async update(id: string, data: UpdateSprintRequest): Promise<Sprint | null> {
    const sprints = this.getSprints();
    const index = sprints.findIndex(s => s.id === id);
    if (index === -1) {
      return null;
    }
    sprints[index] = {
      ...sprints[index],
      ...(data.name !== undefined && { name: data.name }),
      ...(data.startDate !== undefined && { startDate: data.startDate }),
      ...(data.endDate !== undefined && { endDate: data.endDate })
    };
    this.saveSprints(sprints);
    return sprints[index];
  }

  async delete(id: string): Promise<boolean> {
    const sprints = this.getSprints();
    const index = sprints.findIndex(s => s.id === id);
    if (index === -1) {
      return false;
    }
    sprints.splice(index, 1);
    this.saveSprints(sprints);
    return true;
  }

  async deleteByProjectId(projectId: string): Promise<number> {
    const sprints = this.getSprints();
    const originalLength = sprints.length;
    const filteredSprints = sprints.filter(s => s.projectId !== projectId);
    const deletedCount = originalLength - filteredSprints.length;
    if (deletedCount > 0) {
      this.saveSprints(filteredSprints);
    }
    return deletedCount;
  }
}
