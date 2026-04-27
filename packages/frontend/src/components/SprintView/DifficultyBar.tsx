import { Task, Difficulty } from '@task-tracker/shared';

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  1: '#34d399',
  2: '#6ee7b7',
  3: '#fbbf24',
  4: '#fb923c',
  5: '#f87171'
};

interface DifficultyBarProps {
  tasks: Task[];
}

export function DifficultyBar({ tasks }: DifficultyBarProps) {
  if (tasks.length === 0) return null;

  const counts: Record<number, number> = {};
  tasks.forEach(t => {
    counts[t.difficulty] = (counts[t.difficulty] || 0) + 1;
  });

  return (
    <div style={{ display: 'flex', borderRadius: 4, overflow: 'hidden', height: 8 }}>
      {([1, 2, 3, 4, 5] as Difficulty[]).map(d => {
        const count = counts[d] || 0;
        if (count === 0) return null;
        const pct = (count / tasks.length) * 100;
        return (
          <div
            key={d}
            style={{
              width: `${pct}%`,
              backgroundColor: DIFFICULTY_COLORS[d],
              minWidth: 4
            }}
            title={`Difficulty ${d}: ${count} tasks`}
          />
        );
      })}
    </div>
  );
}
