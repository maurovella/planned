import { render, screen, fireEvent } from '@testing-library/react';
import { TaskItem } from './TaskItem';
import { Task } from '@task-tracker/shared';
import { RewardSettingsProvider } from '../../reward/RewardSettingsContext';
import { ReactNode } from 'react';

function Wrapper({ children }: { children: ReactNode }) {
  return <RewardSettingsProvider>{children}</RewardSettingsProvider>;
}

describe('TaskItem', () => {
  const mockTask: Task = {
    id: '1',
    projectId: 'project-1',
    title: 'Test Task',
    description: 'Task description',
    timeNeeded: 60,
    difficulty: 3,
    completed: false,
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  const defaultProps = {
    task: mockTask,
    allTasks: [mockTask] as Task[],
    sprintId: null as string | null,
    onUpdate: jest.fn(),
    onDelete: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render task details', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.getByText('Task description')).toBeInTheDocument();
    expect(screen.getByText('1 hour')).toBeInTheDocument();
    expect(screen.getByText('3 - Medium')).toBeInTheDocument();
  });

  it('should render custom checkbox', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    const toggleBtn = screen.getByLabelText(/Mark "Test Task" as complete/);
    expect(toggleBtn).toBeInTheDocument();
  });

  it('should show completed style when completed', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, completed: true }} />, { wrapper: Wrapper });
    const toggleBtn = screen.getByLabelText(/Mark "Test Task" as incomplete/);
    expect(toggleBtn).toBeInTheDocument();
  });

  it('should call onUpdate with completed:true after animation delay', async () => {
    jest.useFakeTimers();
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByLabelText(/Mark "Test Task"/));
    // Update fires after 400ms animation delay
    jest.advanceTimersByTime(700);
    expect(defaultProps.onUpdate).toHaveBeenCalledWith({ completed: true });
    jest.useRealTimers();
  });

  it('should call onUpdate with completed:false and null actuals when uncompleting', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, completed: true }} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByLabelText(/Mark "Test Task" as incomplete/));
    expect(defaultProps.onUpdate).toHaveBeenCalledWith({
      completed: false,
      actualTime: null,
      actualDifficulty: null,
      completionComment: null
    });
  });

  it('should open edit modal when edit clicked', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByText('Edit Task')).toBeInTheDocument();
  });

  it('should call onUpdate when form submitted', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const input = screen.getByLabelText('Title');
    fireEvent.change(input, { target: { value: 'Updated Task' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(defaultProps.onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Updated Task' })
    );
  });

  it('should close edit modal after submit', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const input = screen.getByLabelText('Title');
    fireEvent.change(input, { target: { value: 'Updated' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.queryByText('Edit Task')).not.toBeInTheDocument();
  });

  it('should open delete confirmation when delete clicked', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Delete Task')).toBeInTheDocument();
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
  });

  it('should call onDelete when confirmed', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);
    expect(defaultProps.onDelete).toHaveBeenCalled();
  });

  it('should close delete modal when cancelled', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText('Delete Task')).not.toBeInTheDocument();
  });

  it('should not render description when empty', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, description: undefined }} />, { wrapper: Wrapper });
    expect(screen.queryByText('Task description')).not.toBeInTheDocument();
  });

  it('should render impact badge when task has impact', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, impact: 4 }} />, { wrapper: Wrapper });
    expect(screen.getByText('4 - High')).toBeInTheDocument();
  });

  it('should not render impact badge when task has no impact', () => {
    render(<TaskItem {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.queryByText(/Minimal|Low|Moderate|High|Critical/)).not.toBeInTheDocument();
  });

  it('should show actual time instead of estimate for completed tasks', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, completed: true, actualTime: 45 }} />, { wrapper: Wrapper });
    expect(screen.getByText('45 min')).toBeInTheDocument();
    expect(screen.queryByText('1 hour')).not.toBeInTheDocument();
  });

  it('should show actual difficulty instead of estimate for completed tasks', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, completed: true, actualDifficulty: 5 }} />, { wrapper: Wrapper });
    expect(screen.getByText('5 - Very Hard')).toBeInTheDocument();
    expect(screen.queryByText('3 - Medium')).not.toBeInTheDocument();
  });

  it('should show estimate when completed task has no actuals', () => {
    render(<TaskItem {...defaultProps} task={{ ...mockTask, completed: true }} />, { wrapper: Wrapper });
    expect(screen.getByText('1 hour')).toBeInTheDocument();
    expect(screen.getByText('3 - Medium')).toBeInTheDocument();
  });
});
