import { Sprint, Task, getSprintStatus } from '@task-tracker/shared';
import { StatCard } from './StatCard';
import { ProgressRing } from '../common/ProgressRing';
import { DifficultyBar } from './DifficultyBar';
import styles from './SprintDashboard.module.css';

interface SprintDashboardProps {
  sprint: Sprint;
  tasks: Task[];
  allProjectSprints: Sprint[];
  allProjectTasks: Task[];
}

export function SprintDashboard({ sprint, tasks, allProjectSprints, allProjectTasks }: SprintDashboardProps) {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const todo = total - done;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  // Time remaining (sum of timeNeeded for incomplete tasks, in hours)
  const timeRemainingMin = tasks
    .filter(t => !t.completed)
    .reduce((sum, t) => sum + t.timeNeeded, 0);
  const timeRemainingH = Math.floor(timeRemainingMin / 60);
  const timeRemainingM = timeRemainingMin % 60;
  const timeRemainingLabel = timeRemainingH > 0
    ? `${timeRemainingH}h ${String(timeRemainingM).padStart(2, '0')}m`
    : `${timeRemainingM}m`;

  // Actual time stats
  const completedTasks = tasks.filter(t => t.completed);
  const hasActualData = completedTasks.some(t => t.actualTime != null);
  const estimatedMin = completedTasks.reduce((sum, t) => sum + t.timeNeeded, 0);
  const actualMin = completedTasks.reduce((sum, t) => sum + (t.actualTime ?? t.timeNeeded), 0);
  const actualHrs = (actualMin / 60).toFixed(1);
  const estimatedHrs = (estimatedMin / 60).toFixed(1);

  // Actual difficulty stats
  const avgEstDiff = completedTasks.length > 0
    ? completedTasks.reduce((s, t) => s + t.difficulty, 0) / completedTasks.length
    : 0;
  const avgActDiff = completedTasks.length > 0
    ? completedTasks.reduce((s, t) => s + (t.actualDifficulty ?? t.difficulty), 0) / completedTasks.length
    : 0;

  // Days remaining
  const now = new Date();
  const endDate = new Date(sprint.endDate);
  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  // Burndown: ideal vs actual
  const startDate = new Date(sprint.startDate);
  const totalDays = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  const elapsedDays = Math.max(0, Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  const idealCompleted = total > 0 ? Math.round((elapsedDays / totalDays) * total) : 0;
  const burndownStatus = done >= idealCompleted ? 'on-track' : 'behind';

  // Velocity: avg completed tasks per completed sprint
  const completedSprints = allProjectSprints.filter(s => getSprintStatus(s) === 'completed');
  let velocity = '—';
  if (completedSprints.length > 0) {
    const totalCompleted = completedSprints.reduce((sum, s) => {
      const sprintTasks = allProjectTasks.filter(t => t.sprintId === s.id && t.completed);
      return sum + sprintTasks.length;
    }, 0);
    velocity = (totalCompleted / completedSprints.length).toFixed(1);
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.grid}>
        <StatCard label="Completion" value={`${completionPct}%`}>
          <ProgressRing percentage={completionPct} size={64} strokeWidth={5} />
        </StatCard>

        <StatCard label="Tasks" value={`${todo} / ${total}`}>
          <span className={styles.subtext}>{todo} To Do &middot; {done} Done</span>
        </StatCard>

        <StatCard label="Time Remaining" value={timeRemainingLabel} />

        <StatCard label="Actual Time" value={hasActualData ? `${actualHrs}h` : '—'}>
          {hasActualData && (
            <span className={styles.subtext}>vs {estimatedHrs}h estimated</span>
          )}
        </StatCard>

        <StatCard label="Actual Difficulty" value={completedTasks.length > 0 && hasActualData ? avgActDiff.toFixed(1) : '—'}>
          {completedTasks.length > 0 && hasActualData && (
            <span className={styles.subtext}>vs {avgEstDiff.toFixed(1)} estimated</span>
          )}
        </StatCard>

        <StatCard label="Days Left" value={daysRemaining} />

        <StatCard label="Difficulty" value="">
          <DifficultyBar tasks={tasks.filter(t => !t.completed)} />
        </StatCard>

        <StatCard label="Burndown" value="">
          <div className={styles.burndownBar}>
            <div className={styles.burndownTrack}>
              <div
                className={styles.burndownIdeal}
                style={{ width: `${total > 0 ? (idealCompleted / total) * 100 : 0}%` }}
              />
              <div
                className={`${styles.burndownActual} ${styles[burndownStatus]}`}
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className={styles.burndownLabel}>
              {done} / {idealCompleted} ideal
            </span>
          </div>
        </StatCard>

        <StatCard label="Velocity" value={`${velocity}`}>
          <span className={styles.subtext}>tasks / sprint</span>
        </StatCard>
      </div>
    </div>
  );
}
