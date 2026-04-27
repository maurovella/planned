import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from './App';
import { projectsApi, tasksApi, sprintsApi } from './services/api';

jest.mock('./services/api');

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (projectsApi.getAll as jest.Mock).mockResolvedValue([]);
    (tasksApi.getAll as jest.Mock).mockResolvedValue([]);
    (sprintsApi.getAll as jest.Mock).mockResolvedValue([]);
  });

  it('should render the app with icon rail', async () => {
    render(<App />);
    expect(screen.getByLabelText('Expand sidebar')).toBeInTheDocument(); // Toggle button
    await waitFor(() => {
      expect(projectsApi.getAll).toHaveBeenCalled();
    });
  });

  it('should show placeholder when no project selected', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Select or create a project to get started')).toBeInTheDocument();
    });
  });

  it('should fetch projects on mount', async () => {
    const mockProjects = [{ id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' }];
    (projectsApi.getAll as jest.Mock).mockResolvedValue(mockProjects);

    render(<App />);

    await waitFor(() => {
      // Project appears as icon in rail with title attribute
      expect(screen.getByTitle('Project 1')).toBeInTheDocument();
    });
  });

  it('should select project and show tasks', async () => {
    const mockProjects = [{ id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' }];
    const mockTasks = [{
      id: '1',
      projectId: '1',
      title: 'Task 1',
      timeNeeded: 30,
      difficulty: 3,
      completed: false,
      sprintId: null,
      createdAt: '2024-01-01T00:00:00.000Z'
    }];

    (projectsApi.getAll as jest.Mock).mockResolvedValue(mockProjects);
    (tasksApi.getAll as jest.Mock).mockResolvedValue(mockTasks);
    (sprintsApi.getAll as jest.Mock).mockResolvedValue([]);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTitle('Project 1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Project 1'));

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
    });
  });

  it('should create a new project', async () => {
    const newProject = { id: '1', name: 'New Project', createdAt: '2024-01-01T00:00:00.000Z' };
    (projectsApi.create as jest.Mock).mockResolvedValue(newProject);
    (sprintsApi.getAll as jest.Mock).mockResolvedValue([]);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTitle('New Project')).toBeDefined;
    });

    fireEvent.click(screen.getByTitle('New Project'));

    fireEvent.change(screen.getByPlaceholderText('Project name'), { target: { value: 'New Project' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(projectsApi.create).toHaveBeenCalledWith({ name: 'New Project' });
    });
  });

  it('should select project and show flyout with edit/delete', async () => {
    const mockProjects = [{ id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' }];
    (projectsApi.getAll as jest.Mock).mockResolvedValue(mockProjects);
    (tasksApi.getAll as jest.Mock).mockResolvedValue([]);
    (sprintsApi.getAll as jest.Mock).mockResolvedValue([]);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTitle('Project 1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Project 1'));

    await waitFor(() => {
      // Flyout shows project name
      expect(screen.getByText('Project 1')).toBeInTheDocument();
      // Flyout has Edit and Delete buttons
      expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    });
  });

  it('should create a task', async () => {
    const mockProjects = [{ id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' }];
    const mockTask = {
      id: '1',
      projectId: '1',
      title: 'New Task',
      timeNeeded: 30,
      difficulty: 3,
      completed: false,
      sprintId: null,
      createdAt: '2024-01-01T00:00:00.000Z'
    };

    (projectsApi.getAll as jest.Mock).mockResolvedValue(mockProjects);
    (tasksApi.getAll as jest.Mock).mockResolvedValue([]);
    (tasksApi.create as jest.Mock).mockResolvedValue(mockTask);
    (sprintsApi.getAll as jest.Mock).mockResolvedValue([]);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTitle('Project 1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Project 1'));

    await waitFor(() => {
      expect(screen.getByText('+ Add Task')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('+ Add Task'));
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New Task' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(tasksApi.create).toHaveBeenCalled();
    });
  });

  it('should show completion modal and complete task via skip', async () => {
    const mockProjects = [{ id: '1', name: 'Project 1', createdAt: '2024-01-01T00:00:00.000Z' }];
    const mockTasks = [{
      id: '1',
      projectId: '1',
      title: 'Task 1',
      timeNeeded: 30,
      difficulty: 3,
      completed: false,
      sprintId: null,
      createdAt: '2024-01-01T00:00:00.000Z'
    }];

    (projectsApi.getAll as jest.Mock).mockResolvedValue(mockProjects);
    (tasksApi.getAll as jest.Mock).mockResolvedValue(mockTasks);
    (tasksApi.update as jest.Mock).mockResolvedValue({ ...mockTasks[0], completed: true });
    (sprintsApi.getAll as jest.Mock).mockResolvedValue([]);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTitle('Project 1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Project 1'));

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
    });

    // Custom checkbox is a button with aria-label — now completes immediately
    const toggleBtn = screen.getByLabelText(/Mark "Task 1"/);
    fireEvent.click(toggleBtn);

    await waitFor(() => {
      expect(tasksApi.update).toHaveBeenCalledWith('1', { completed: true });
    });
  });
});
