import {
  Project,
  Task,
  Sprint,
  CreateProjectRequest,
  UpdateProjectRequest,
  CreateTaskRequest,
  UpdateTaskRequest,
  CreateSprintRequest,
  UpdateSprintRequest
} from '@task-tracker/shared';

const API_BASE = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new ApiError(response.status, error.error || 'Unknown error');
  }
  if (response.status === 204) {
    return undefined as T;
  }
  const data = await response.json();
  return data.data;
}

// Projects API
export const projectsApi = {
  async getAll(): Promise<Project[]> {
    const response = await fetch(`${API_BASE}/projects`);
    return handleResponse<Project[]>(response);
  },

  async getById(id: string): Promise<Project> {
    const response = await fetch(`${API_BASE}/projects/${id}`);
    return handleResponse<Project>(response);
  },

  async create(data: CreateProjectRequest): Promise<Project> {
    const response = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse<Project>(response);
  },

  async update(id: string, data: UpdateProjectRequest): Promise<Project> {
    const response = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse<Project>(response);
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'DELETE'
    });
    return handleResponse<void>(response);
  }
};

// Tasks API
export const tasksApi = {
  async getAll(projectId?: string): Promise<Task[]> {
    const url = projectId
      ? `${API_BASE}/tasks?projectId=${encodeURIComponent(projectId)}`
      : `${API_BASE}/tasks`;
    const response = await fetch(url);
    return handleResponse<Task[]>(response);
  },

  async getById(id: string): Promise<Task> {
    const response = await fetch(`${API_BASE}/tasks/${id}`);
    return handleResponse<Task>(response);
  },

  async create(data: CreateTaskRequest): Promise<Task> {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse<Task>(response);
  },

  async update(id: string, data: UpdateTaskRequest): Promise<Task> {
    const response = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse<Task>(response);
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'DELETE'
    });
    return handleResponse<void>(response);
  }
};

// Sprints API
export const sprintsApi = {
  async getAll(projectId?: string): Promise<Sprint[]> {
    const url = projectId
      ? `${API_BASE}/sprints?projectId=${encodeURIComponent(projectId)}`
      : `${API_BASE}/sprints`;
    const response = await fetch(url);
    return handleResponse<Sprint[]>(response);
  },

  async getById(id: string): Promise<Sprint> {
    const response = await fetch(`${API_BASE}/sprints/${id}`);
    return handleResponse<Sprint>(response);
  },

  async create(data: CreateSprintRequest): Promise<Sprint> {
    const response = await fetch(`${API_BASE}/sprints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse<Sprint>(response);
  },

  async update(id: string, data: UpdateSprintRequest): Promise<Sprint> {
    const response = await fetch(`${API_BASE}/sprints/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse<Sprint>(response);
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/sprints/${id}`, {
      method: 'DELETE'
    });
    return handleResponse<void>(response);
  }
};

export { ApiError };
