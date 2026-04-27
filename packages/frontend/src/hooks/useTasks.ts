import { useState, useEffect, useCallback } from 'react';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '@task-tracker/shared';
import { tasksApi } from '../services/api';
import { SyncStatus } from '../reward/types';

interface SyncState {
  taskId: string;
  status: SyncStatus;
  error?: string;
}

interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  createTask: (data: CreateTaskRequest) => Promise<Task>;
  updateTask: (id: string, data: UpdateTaskRequest) => Promise<Task>;
  updateTaskOptimistic: (id: string, data: UpdateTaskRequest) => {
    rollback: () => void;
    sync: () => Promise<Task>;
  };
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<Task>;
  syncStates: SyncState[];
  retrySyncTask: (id: string, data: UpdateTaskRequest) => Promise<Task>;
  refresh: () => Promise<void>;
}

export function useTasks(projectId: string | null): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStates, setSyncStates] = useState<SyncState[]>([]);

  const fetchTasks = useCallback(async () => {
    if (!projectId) {
      setTasks([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await tasksApi.getAll(projectId);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(async (data: CreateTaskRequest): Promise<Task> => {
    const task = await tasksApi.create(data);
    setTasks(prev => [...prev, task]);
    return task;
  }, []);

  const updateTask = useCallback(async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    const updated = await tasksApi.update(id, data);
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
    return updated;
  }, []);

  // Optimistic update: apply immediately, return rollback + sync handles
  const updateTaskOptimistic = useCallback((id: string, data: UpdateTaskRequest) => {
    // Capture previous state for rollback
    let previousTask: Task | undefined;
    setTasks(prev => {
      previousTask = prev.find(t => t.id === id);
      return prev.map(t => t.id === id ? { ...t, ...data } as Task : t);
    });

    // Set sync status to syncing
    setSyncStates(prev => [
      ...prev.filter(s => s.taskId !== id),
      { taskId: id, status: 'syncing' as SyncStatus },
    ]);

    const rollback = () => {
      if (previousTask) {
        setTasks(prev => prev.map(t => t.id === id ? previousTask! : t));
      }
      setSyncStates(prev => prev.filter(s => s.taskId !== id));
    };

    const sync = async (): Promise<Task> => {
      try {
        const updated = await tasksApi.update(id, data);
        setTasks(prev => prev.map(t => t.id === id ? updated : t));
        setSyncStates(prev => [
          ...prev.filter(s => s.taskId !== id),
          { taskId: id, status: 'synced' as SyncStatus },
        ]);
        // Clear synced state after a moment
        setTimeout(() => {
          setSyncStates(prev => prev.filter(s => s.taskId !== id));
        }, 2000);
        return updated;
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Sync failed';
        setSyncStates(prev => [
          ...prev.filter(s => s.taskId !== id),
          { taskId: id, status: 'error' as SyncStatus, error: errMsg },
        ]);
        throw err;
      }
    };

    return { rollback, sync };
  }, []);

  const retrySyncTask = useCallback(async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    setSyncStates(prev => [
      ...prev.filter(s => s.taskId !== id),
      { taskId: id, status: 'syncing' as SyncStatus },
    ]);
    try {
      const updated = await tasksApi.update(id, data);
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
      setSyncStates(prev => prev.filter(s => s.taskId !== id));
      return updated;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Sync failed';
      setSyncStates(prev => [
        ...prev.filter(s => s.taskId !== id),
        { taskId: id, status: 'error' as SyncStatus, error: errMsg },
      ]);
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    await tasksApi.delete(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleComplete = useCallback(async (id: string): Promise<Task> => {
    const task = tasks.find(t => t.id === id);
    if (!task) {
      throw new Error('Task not found');
    }
    return updateTask(id, { completed: !task.completed });
  }, [tasks, updateTask]);

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    updateTaskOptimistic,
    deleteTask,
    toggleComplete,
    syncStates,
    retrySyncTask,
    refresh: fetchTasks
  };
}
