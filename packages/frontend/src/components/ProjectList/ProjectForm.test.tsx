import { render, screen, fireEvent } from '@testing-library/react';
import { ProjectForm } from './ProjectForm';

describe('ProjectForm', () => {
  const defaultProps = {
    onSubmit: jest.fn(),
    onCancel: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form with empty input', () => {
    render(<ProjectForm {...defaultProps} />);
    expect(screen.getByPlaceholderText('Project name')).toHaveValue('');
  });

  it('should render with initial name', () => {
    render(<ProjectForm {...defaultProps} initialName="My Project" />);
    expect(screen.getByPlaceholderText('Project name')).toHaveValue('My Project');
  });

  it('should update input value on change', () => {
    render(<ProjectForm {...defaultProps} />);
    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: 'New Project' } });
    expect(input).toHaveValue('New Project');
  });

  it('should call onSubmit with trimmed name', () => {
    render(<ProjectForm {...defaultProps} />);
    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: '  Test Project  ' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);
    expect(defaultProps.onSubmit).toHaveBeenCalledWith('Test Project');
  });

  it('should not call onSubmit when name is empty', () => {
    render(<ProjectForm {...defaultProps} />);
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);
    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it('should not call onSubmit when name is only whitespace', () => {
    render(<ProjectForm {...defaultProps} />);
    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Create' }).closest('form')!);
    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it('should call onCancel when cancel button is clicked', () => {
    render(<ProjectForm {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('should use custom submit label', () => {
    render(<ProjectForm {...defaultProps} submitLabel="Save" />);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('should disable submit button when input is empty', () => {
    render(<ProjectForm {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
  });

  it('should enable submit button when input has value', () => {
    render(<ProjectForm {...defaultProps} />);
    const input = screen.getByPlaceholderText('Project name');
    fireEvent.change(input, { target: { value: 'Test' } });
    expect(screen.getByRole('button', { name: 'Create' })).toBeEnabled();
  });
});
