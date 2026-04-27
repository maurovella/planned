import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProjectList } from './ProjectList';
import { Project } from '@task-tracker/shared';

describe('ProjectList', () => {
  const mockProjects: Project[] = [
    { id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' },
    { id: '2', name: 'Project 2', createdAt: '2024-01-02T00:00:00.000Z' }
  ];

  const defaultProps = {
    projects: mockProjects,
    loading: false,
    error: null,
    selectedProjectId: null,
    onSelectProject: jest.fn(),
    onCreateProject: jest.fn().mockResolvedValue(undefined),
    onUpdateProject: jest.fn().mockResolvedValue(undefined),
    onDeleteProject: jest.fn().mockResolvedValue(undefined)
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render loading state', () => {
    render(<ProjectList {...defaultProps} loading />);
    expect(screen.getByText('Loading projects...')).toBeInTheDocument();
  });

  it('should render error state', () => {
    render(<ProjectList {...defaultProps} error="Failed to load" />);
    expect(screen.getByText('Error: Failed to load')).toBeInTheDocument();
  });

  it('should render empty state', () => {
    render(<ProjectList {...defaultProps} projects={[]} />);
    expect(screen.getByText(/No projects yet/)).toBeInTheDocument();
  });

  it('should render project list', () => {
    render(<ProjectList {...defaultProps} />);
    expect(screen.getByText('Project 1')).toBeInTheDocument();
    expect(screen.getByText('Project 2')).toBeInTheDocument();
  });

  it('should open create modal when + New clicked', () => {
    render(<ProjectList {...defaultProps} />);
    fireEvent.click(screen.getByText('+ New'));
    expect(screen.getByText('Create Project')).toBeInTheDocument();
  });

  it('should call onCreateProject and close modal', async () => {
    render(<ProjectList {...defaultProps} />);
    fireEvent.click(screen.getByText('+ New'));

    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: 'New Project' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(defaultProps.onCreateProject).toHaveBeenCalledWith({ name: 'New Project' });
    });
  });

  it('should call onSelectProject when project clicked', () => {
    render(<ProjectList {...defaultProps} />);
    fireEvent.click(screen.getByText('Project 1'));
    expect(defaultProps.onSelectProject).toHaveBeenCalledWith('1');
  });

  it('should highlight selected project', () => {
    render(<ProjectList {...defaultProps} selectedProjectId="1" />);
    expect(screen.getByText('Project 1').parentElement).toHaveClass('selected');
  });

  it('should call onUpdateProject when project edited', async () => {
    render(<ProjectList {...defaultProps} />);

    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    fireEvent.click(editButtons[0]);

    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: 'Updated' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(defaultProps.onUpdateProject).toHaveBeenCalledWith('1', { name: 'Updated' });
    });
  });

  it('should call onDeleteProject when project deleted', async () => {
    render(<ProjectList {...defaultProps} />);

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);

    await waitFor(() => {
      expect(defaultProps.onDeleteProject).toHaveBeenCalledWith('1');
    });
  });
});
