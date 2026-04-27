import { render, screen, fireEvent } from '@testing-library/react';
import { TaskForm } from './TaskForm';

describe('TaskForm', () => {
  const defaultProps = {
    onSubmit: jest.fn(),
    onCancel: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form fields', () => {
    render(<TaskForm {...defaultProps} />);
    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText(/Description/)).toBeInTheDocument();
    expect(screen.getByLabelText('Time Needed')).toBeInTheDocument();
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument();
  });

  it('should render with initial data', () => {
    render(
      <TaskForm
        {...defaultProps}
        initialData={{
          title: 'My Task',
          description: 'Description',
          timeNeeded: 60,
          difficulty: 4
        }}
      />
    );
    expect(screen.getByLabelText('Title')).toHaveValue('My Task');
    expect(screen.getByLabelText(/Description/)).toHaveValue('Description');
    expect(screen.getByLabelText('Time Needed')).toHaveValue('60');
    expect(screen.getByLabelText('Difficulty')).toHaveValue('4');
  });

  it('should call onSubmit with form data', () => {
    render(<TaskForm {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New Task' } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Details' } });
    fireEvent.change(screen.getByLabelText('Time Needed'), { target: { value: '90' } });
    fireEvent.change(screen.getByLabelText('Difficulty'), { target: { value: '5' } });

    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);

    expect(defaultProps.onSubmit).toHaveBeenCalledWith({
      title: 'New Task',
      description: 'Details',
      timeNeeded: 90,
      difficulty: 5,
      sprintId: null
    });
  });

  it('should trim whitespace from title and description', () => {
    render(<TaskForm {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: '  Task  ' } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: '  Desc  ' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);

    expect(defaultProps.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Task',
        description: 'Desc'
      })
    );
  });

  it('should not submit when title is empty', () => {
    render(<TaskForm {...defaultProps} />);
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);
    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it('should call onCancel when cancel clicked', () => {
    render(<TaskForm {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('should use custom submit label', () => {
    render(<TaskForm {...defaultProps} submitLabel="Save Changes" />);
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument();
  });

  it('should disable submit when title is empty', () => {
    render(<TaskForm {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
  });

  it('should enable submit when title has value', () => {
    render(<TaskForm {...defaultProps} />);
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Task' } });
    expect(screen.getByRole('button', { name: 'Create' })).toBeEnabled();
  });

  it('should have default values for time and difficulty', () => {
    render(<TaskForm {...defaultProps} />);
    expect(screen.getByLabelText('Time Needed')).toHaveValue('30');
    expect(screen.getByLabelText('Difficulty')).toHaveValue('3');
  });

  it('should render sprint selector when sprints provided', () => {
    const sprints = [
      { id: 's1', projectId: 'p1', name: 'Sprint 1', startDate: '2024-01-01', endDate: '2024-01-14', createdAt: '2024-01-01T00:00:00.000Z' }
    ];
    render(<TaskForm {...defaultProps} sprints={sprints} />);
    expect(screen.getByLabelText('Sprint')).toBeInTheDocument();
  });

  it('should render impact field', () => {
    render(<TaskForm {...defaultProps} />);
    expect(screen.getByLabelText('Impact')).toBeInTheDocument();
  });

  it('should submit with impact value when selected', () => {
    render(<TaskForm {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Task with impact' } });
    fireEvent.change(screen.getByLabelText('Impact'), { target: { value: '4' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);

    expect(defaultProps.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Task with impact',
        impact: 4
      })
    );
  });

  it('should submit without impact when none selected', () => {
    render(<TaskForm {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'No impact task' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);

    expect(defaultProps.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        impact: undefined
      })
    );
  });
});
