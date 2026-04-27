import { render, screen, fireEvent } from '@testing-library/react';
import { ProjectItem } from './ProjectItem';
import { Project } from '@task-tracker/shared';

describe('ProjectItem', () => {
  const mockProject: Project = {
    id: '1',
    name: 'Test Project',
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  const defaultProps = {
    project: mockProject,
    isSelected: false,
    onSelect: jest.fn(),
    onUpdate: jest.fn(),
    onDelete: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render project name', () => {
    render(<ProjectItem {...defaultProps} />);
    expect(screen.getByText('Test Project')).toBeInTheDocument();
  });

  it('should call onSelect when clicked', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByText('Test Project'));
    expect(defaultProps.onSelect).toHaveBeenCalled();
  });

  it('should apply selected style when selected', () => {
    render(<ProjectItem {...defaultProps} isSelected />);
    expect(screen.getByText('Test Project').parentElement).toHaveClass('selected');
  });

  it('should open edit modal when edit button clicked', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByText('Edit Project')).toBeInTheDocument();
  });

  it('should not trigger select when edit button clicked', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(defaultProps.onSelect).not.toHaveBeenCalled();
  });

  it('should call onUpdate when form is submitted', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: 'Updated Project' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(defaultProps.onUpdate).toHaveBeenCalledWith('Updated Project');
  });

  it('should close edit modal after submit', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: 'Updated' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.queryByText('Edit Project')).not.toBeInTheDocument();
  });

  it('should open delete confirmation when delete button clicked', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Delete Project')).toBeInTheDocument();
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
  });

  it('should call onDelete when confirmed', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);
    expect(defaultProps.onDelete).toHaveBeenCalled();
  });

  it('should close delete modal when cancelled', () => {
    render(<ProjectItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText('Delete Project')).not.toBeInTheDocument();
  });
});
