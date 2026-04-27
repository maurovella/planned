import { useState, useEffect, useCallback } from 'react';
import { Sprint, CreateSprintRequest, UpdateSprintRequest, getSprintStatus } from '@task-tracker/shared';
import { sprintsApi } from '../services/api';

interface UseSprintsResult {
  sprints: Sprint[];
  loading: boolean;
  error: string | null;
  selectedSprintId: string | null;
  selectSprint: (id: string | null) => void;
  createSprint: (data: CreateSprintRequest) => Promise<Sprint>;
  updateSprint: (id: string, data: UpdateSprintRequest) => Promise<Sprint>;
  deleteSprint: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useSprints(projectId: string | null): UseSprintsResult {
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSprintId, setSelectedSprintId] = useState<string | null>(null);

  const fetchSprints = useCallback(async () => {
    if (!projectId) {
      setSprints([]);
      setSelectedSprintId(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await sprintsApi.getAll(projectId);
      setSprints(data);

      // Auto-select active sprint if none selected
      const activeSprint = data.find(s => getSprintStatus(s) === 'active');
      if (activeSprint) {
        setSelectedSprintId(activeSprint.id);
      } else {
        setSelectedSprintId(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sprints');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchSprints();
  }, [fetchSprints]);

  const selectSprint = useCallback((id: string | null) => {
    setSelectedSprintId(id);
  }, []);

  const createSprint = useCallback(async (data: CreateSprintRequest): Promise<Sprint> => {
    const sprint = await sprintsApi.create(data);
    setSprints(prev => [...prev, sprint]);
    return sprint;
  }, []);

  const updateSprint = useCallback(async (id: string, data: UpdateSprintRequest): Promise<Sprint> => {
    const updated = await sprintsApi.update(id, data);
    setSprints(prev => prev.map(s => s.id === id ? updated : s));
    return updated;
  }, []);

  const deleteSprint = useCallback(async (id: string): Promise<void> => {
    await sprintsApi.delete(id);
    setSprints(prev => prev.filter(s => s.id !== id));
    if (selectedSprintId === id) {
      setSelectedSprintId(null);
    }
  }, [selectedSprintId]);

  return {
    sprints,
    loading,
    error,
    selectedSprintId,
    selectSprint,
    createSprint,
    updateSprint,
    deleteSprint,
    refresh: fetchSprints
  };
}
