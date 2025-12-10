import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SequenceBuilder } from '@/components/campaigns/sequence-builder';

describe('SequenceBuilder', () => {
  const mockOnStepsChange = vi.fn();

  beforeEach(() => {
    mockOnStepsChange.mockClear();
  });

  it('renders empty state with add button', () => {
    render(<SequenceBuilder steps={[]} onStepsChange={mockOnStepsChange} />);

    expect(screen.getByText(/no steps yet/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add step/i })).toBeInTheDocument();
  });

  it('adds new step when clicking add button', async () => {
    const user = userEvent.setup();
    render(<SequenceBuilder steps={[]} onStepsChange={mockOnStepsChange} />);

    const addButton = screen.getByRole('button', { name: /add.*step/i });
    await user.click(addButton);

    await waitFor(() => {
      expect(mockOnStepsChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            order: 1,
            subject: '',
            body: '',
            delayHours: 0, // First step has no delay
          }),
        ])
      );
    });
  });

  it('renders existing steps', () => {
    const steps = [
      { id: '1', order: 1, subject: 'First Email', body: 'Hello!', delayHours: 0 },
      { id: '2', order: 2, subject: 'Follow Up', body: 'Following up...', delayHours: 48 },
    ];

    render(<SequenceBuilder steps={steps} onStepsChange={mockOnStepsChange} />);

    expect(screen.getByText('Step 1')).toBeInTheDocument();
    expect(screen.getByText('Step 2')).toBeInTheDocument();
  });

  it('displays delay between steps', () => {
    const steps = [
      { id: '1', order: 1, subject: 'First', body: 'Body', delayHours: 0 },
      { id: '2', order: 2, subject: 'Second', body: 'Body', delayHours: 48 },
    ];

    render(<SequenceBuilder steps={steps} onStepsChange={mockOnStepsChange} />);

    // Should show "Wait 48 hours" or "Wait 2 days" between steps
    expect(screen.getByText(/48 hours|2 days/i)).toBeInTheDocument();
  });

  it('allows editing step subject', async () => {
    const user = userEvent.setup();
    const steps = [
      { id: '1', order: 1, subject: 'Initial Subject', body: 'Body', delayHours: 0 },
    ];

    render(<SequenceBuilder steps={steps} onStepsChange={mockOnStepsChange} />);

    // Click edit button or step to expand it
    const editButton = screen.getByTestId('edit-step-1');
    await user.click(editButton);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Initial Subject')).toBeInTheDocument();
    });
  });

  it('deletes step when clicking delete button', async () => {
    const user = userEvent.setup();
    const steps = [
      { id: '1', order: 1, subject: 'First', body: 'Body 1', delayHours: 0 },
      { id: '2', order: 2, subject: 'Second', body: 'Body 2', delayHours: 24 },
    ];

    render(<SequenceBuilder steps={steps} onStepsChange={mockOnStepsChange} />);

    const deleteButton = screen.getByTestId('delete-step-1');
    await user.click(deleteButton);

    await waitFor(() => {
      expect(mockOnStepsChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ id: '2', order: 1 }),
        ])
      );
    });
  });

  it('maintains step order after deletion', async () => {
    const user = userEvent.setup();
    const steps = [
      { id: '1', order: 1, subject: 'First', body: '', delayHours: 0 },
      { id: '2', order: 2, subject: 'Second', body: '', delayHours: 24 },
      { id: '3', order: 3, subject: 'Third', body: '', delayHours: 24 },
    ];

    render(<SequenceBuilder steps={steps} onStepsChange={mockOnStepsChange} />);

    // Delete the middle step
    const deleteButton = screen.getByTestId('delete-step-2');
    await user.click(deleteButton);

    await waitFor(() => {
      expect(mockOnStepsChange).toHaveBeenCalledWith([
        expect.objectContaining({ id: '1', order: 1 }),
        expect.objectContaining({ id: '3', order: 2 }),
      ]);
    });
  });
});
