import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from './Select';

describe('Select', () => {
  const options = [
    { value: 1, label: 'Option 1' },
    { value: 2, label: 'Option 2' },
    { value: 3, label: 'Option 3' }
  ];

  const stringOptions = [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B' }
  ];

  it('should render all options', () => {
    const onChange = jest.fn();
    render(<Select value={1} onChange={onChange} options={options} />);

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('should render with label', () => {
    const onChange = jest.fn();
    render(<Select value={1} onChange={onChange} options={options} label="Choose option" />);

    expect(screen.getByLabelText('Choose option')).toBeInTheDocument();
  });

  it('should call onChange with number value', () => {
    const onChange = jest.fn();
    render(<Select value={1} onChange={onChange} options={options} />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: '2' } });
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('should call onChange with string value', () => {
    const onChange = jest.fn();
    render(<Select value="a" onChange={onChange} options={stringOptions} />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'b' } });
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('should show selected value', () => {
    const onChange = jest.fn();
    render(<Select value={2} onChange={onChange} options={options} />);

    expect(screen.getByRole('combobox')).toHaveValue('2');
  });

  it('should be disabled when disabled prop is true', () => {
    const onChange = jest.fn();
    render(<Select value={1} onChange={onChange} options={options} disabled />);

    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('should use custom id when provided', () => {
    const onChange = jest.fn();
    render(<Select value={1} onChange={onChange} options={options} id="custom-id" label="Label" />);

    expect(screen.getByLabelText('Label')).toHaveAttribute('id', 'custom-id');
  });
});
