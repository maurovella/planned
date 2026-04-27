import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TaskList } from './TaskList';
import { Task } from '@task-tracker/shared';

describe('TaskList', () => {
  const mockTasks: Task[] = [
    {
      id: '1',
      projectId: 'project-1',
      title: 'Task 1',
      timeNeeded: 30,
      difficulty: 2,
      completed: false,
      createdAt: '2024-01-01T00:00:00.000Z'
    },
    {
      id: '2',
      projectId: 'project-1',
      title: 'Completed Task',
      timeNeeded: 60,
      difficulty: 3,
      completed: true,
      createdAt: '2024-01-02T00:00:00.000Z'
    }
  ];

  const defaultProps = {
    projectId: 'project-1',
    projectName: 'My Project',
    tasks: mockTasks,
    loading: false,
    error: null,
    onCreateTask: jest.fn().mockResolvedValue(undefined),
    onUpdateTask: jest.fn().mockResolvedValue(undefined),
    onDeleteTask: jest.fn().mockResolvedValue(undefined)
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show placeholder when no project selected', () => {
    render(<TaskList {...defaultProps} projectId={null} projectName={null} />);
    expect(screen.getByText('Select a project to view tasks')).toBeInTheDocument();
  });

  it('should show loading state', () => {
    render(<TaskList {...defaultProps} loading />);
    expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
  });

  it('should show error state', () => {
    render(<TaskList {...defaultProps} error="Failed to load" />);
    expect(screen.getByText('Error: Failed to load')).toBeInTheDocument();
  });

  it('should show empty state', () => {
    render(<TaskList {...defaultProps} tasks={[]} />);
    expect(screen.getByText(/No tasks yet/)).toBeInTheDocument();
  });

  it('should render header with backlog label', () => {
    render(<TaskList {...defaultProps} />);
    // With no sprintId, it shows "ProjectName — Backlog"
    expect(screen.getByText('My Project — Backlog')).toBeInTheDocument();
  });

  it('should separate incomplete and completed tasks', () => {
    render(<TaskList {...defaultProps} />);
    expect(screen.getByText('To Do (1)')).toBeInTheDocument();
    expect(screen.getByText('Completed (1)')).toBeInTheDocument();
  });

  it('should render task items', () => {
    render(<TaskList {...defaultProps} />);
    expect(screen.getByText('Task 1')).toBeInTheDocument();
    expect(screen.getByText('Completed Task')).toBeInTheDocument();
  });

  it('should open create modal when + Add Task clicked', () => {
    render(<TaskList {...defaultProps} />);
    fireEvent.click(screen.getByText('+ Add Task'));
    expect(screen.getByText('Add Task')).toBeInTheDocument();
  });

  it('should call onCreateTask when form submitted', async () => {
    render(<TaskList {...defaultProps} />);
    fireEvent.click(screen.getByText('+ Add Task'));

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New Task' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(defaultProps.onCreateTask).toHaveBeenCalledWith(
        expect.objectContaining({
          projectId: 'project-1',
          title: 'New Task',
          timeNeeded: 30,
          difficulty: 3
        })
      );
    });
  });

  it('should call onUpdateTask when task edited', async () => {
    render(<TaskList {...defaultProps} />);

    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    fireEvent.click(editButtons[0]);

    const input = screen.getByLabelText('Title');
    fireEvent.change(input, { target: { value: 'Updated Task' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(defaultProps.onUpdateTask).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ title: 'Updated Task' })
      );
    });
  });

  it('should call onDeleteTask when task deleted', async () => {
    render(<TaskList {...defaultProps} />);

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);

    await waitFor(() => {
      expect(defaultProps.onDeleteTask).toHaveBeenCalledWith('1');
    });
  });

  it('should complete task after animation delay when checkbox clicked', () => {
    jest.useFakeTimers();
    render(<TaskList {...defaultProps} />);
    const toggleBtn = screen.getByLabelText(/Mark "Task 1"/);
    fireEvent.click(toggleBtn);
    jest.advanceTimersByTime(700);
    expect(defaultProps.onUpdateTask).toHaveBeenCalledWith('1', { completed: true });
    jest.useRealTimers();
  });

  it('should not show To Do section when all tasks complete', () => {
    const allComplete = mockTasks.map(t => ({ ...t, completed: true }));
    render(<TaskList {...defaultProps} tasks={allComplete} />);
    expect(screen.queryByText(/To Do/)).not.toBeInTheDocument();
    expect(screen.getByText('Completed (2)')).toBeInTheDocument();
  });

  it('should not show Completed section when no tasks complete', () => {
    const noneComplete = mockTasks.map(t => ({ ...t, completed: false }));
    render(<TaskList {...defaultProps} tasks={noneComplete} />);
    expect(screen.getByText('To Do (2)')).toBeInTheDocument();
    expect(screen.queryByText(/^Completed \(\d+\)$/)).not.toBeInTheDocument();
  });

  it('should sort incomplete tasks by impact (high first)', () => {
    const tasksWithImpact: Task[] = [
      { ...mockTasks[0], id: 'a', title: 'Low Impact', impact: 1, completed: false },
      { ...mockTasks[0], id: 'b', title: 'High Impact', impact: 5, completed: false },
      { ...mockTasks[0], id: 'c', title: 'No Impact', completed: false },
    ];
    render(<TaskList {...defaultProps} tasks={tasksWithImpact} />);
    const taskItems = screen.getAllByText(/Impact|No Impact/);
    expect(taskItems[0]).toHaveTextContent('High Impact');
    expect(taskItems[1]).toHaveTextContent('Low Impact');
    expect(taskItems[2]).toHaveTextContent('No Impact');
  });
});
