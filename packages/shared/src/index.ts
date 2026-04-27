// Entity types
export interface Project {
  id: string;
  name: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  timeNeeded: number;
  difficulty: Difficulty;
  impact?: Impact;
  completed: boolean;
  sprintId?: string | null;
  actualTime?: number;
  actualDifficulty?: Difficulty;
  completionComment?: string;
  createdAt: string;
}

// Value types
export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type Impact = 1 | 2 | 3 | 4 | 5;
export type TimeNeeded = 5 | 15 | 30 | 45 | 60 | 90 | 120 | 180 | 240;

export const TIME_OPTIONS: { value: TimeNeeded; label: string }[] = [
  { value: 5, label: '5 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1.5 hours' },
  { value: 120, label: '2 hours' },
  { value: 180, label: '3 hours' },
  { value: 240, label: '4 hours' },
];

export const IMPACT_OPTIONS: { value: Impact; label: string }[] = [
  { value: 1, label: '1 - Minimal' },
  { value: 2, label: '2 - Low' },
  { value: 3, label: '3 - Moderate' },
  { value: 4, label: '4 - High' },
  { value: 5, label: '5 - Critical' },
];

export const DIFFICULTY_OPTIONS: { value: Difficulty; label: string }[] = [
  { value: 1, label: '1 - Very Easy' },
  { value: 2, label: '2 - Easy' },
  { value: 3, label: '3 - Medium' },
  { value: 4, label: '4 - Hard' },
  { value: 5, label: '5 - Very Hard' },
];

// Sprint types
export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export type SprintStatus = 'upcoming' | 'active' | 'completed';

export function getSprintStatus(sprint: Sprint): SprintStatus {
  const now = new Date();
  const start = new Date(sprint.startDate);
  const end = new Date(sprint.endDate);
  if (now < start) return 'upcoming';
  if (now > end) return 'completed';
  return 'active';
}

// API Request types
export interface CreateProjectRequest {
  name: string;
}

export interface UpdateProjectRequest {
  name: string;
}

export interface CreateTaskRequest {
  projectId: string;
  title: string;
  description?: string;
  timeNeeded: number;
  difficulty: Difficulty;
  impact?: Impact;
  sprintId?: string | null;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  timeNeeded?: number;
  difficulty?: Difficulty;
  impact?: Impact | null;
  completed?: boolean;
  sprintId?: string | null;
  actualTime?: number | null;
  actualDifficulty?: Difficulty | null;
  completionComment?: string | null;
}

export interface CreateSprintRequest {
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface UpdateSprintRequest {
  name?: string;
  startDate?: string;
  endDate?: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: string;
}
