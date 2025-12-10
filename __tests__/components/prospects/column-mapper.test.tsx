import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColumnMapper } from '@/components/prospects/column-mapper';

describe('ColumnMapper', () => {
  const mockOnMappingComplete = vi.fn();
  const sampleHeaders = ['email_address', 'first', 'last', 'company_name', 'title'];
  const samplePreview = [
    { email_address: 'john@example.com', first: 'John', last: 'Doe', company_name: 'Acme', title: 'CEO' },
    { email_address: 'jane@example.com', first: 'Jane', last: 'Smith', company_name: 'Tech Co', title: 'CTO' },
  ];

  beforeEach(() => {
    mockOnMappingComplete.mockClear();
  });

  it('renders all CSV headers', () => {
    render(
      <ColumnMapper
        headers={sampleHeaders}
        preview={samplePreview}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    sampleHeaders.forEach((header) => {
      expect(screen.getByText(header)).toBeInTheDocument();
    });
  });

  it('auto-detects email column', () => {
    render(
      <ColumnMapper
        headers={sampleHeaders}
        preview={samplePreview}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    // The email_address column should be auto-mapped to "email"
    const emailSelect = screen.getByTestId('mapping-email_address');
    expect(emailSelect).toHaveValue('email');
  });

  it('auto-detects first name column', () => {
    render(
      <ColumnMapper
        headers={sampleHeaders}
        preview={samplePreview}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    const firstNameSelect = screen.getByTestId('mapping-first');
    expect(firstNameSelect).toHaveValue('firstName');
  });

  it('allows manual column mapping', async () => {
    const user = userEvent.setup();
    render(
      <ColumnMapper
        headers={['col1', 'col2']}
        preview={[{ col1: 'test@example.com', col2: 'John' }]}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    const select = screen.getByTestId('mapping-col1');
    await user.selectOptions(select, 'email');

    expect(select).toHaveValue('email');
  });

  it('shows preview data for each column', () => {
    render(
      <ColumnMapper
        headers={sampleHeaders}
        preview={samplePreview}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    // Should show preview values
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('John')).toBeInTheDocument();
  });

  it('validates required email field before proceeding', async () => {
    const user = userEvent.setup();
    render(
      <ColumnMapper
        headers={['col1', 'col2']}
        preview={[{ col1: 'test', col2: 'John' }]}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    // Clear any auto-mapping by setting to skip
    const select = screen.getByTestId('mapping-col1');
    await user.selectOptions(select, '');

    const continueButton = screen.getByRole('button', { name: /continue/i });
    await user.click(continueButton);

    // Should show error about required email field
    await waitFor(() => {
      expect(screen.getByText(/email field is required/i)).toBeInTheDocument();
    });
    expect(mockOnMappingComplete).not.toHaveBeenCalled();
  });

  it('calls onMappingComplete with correct mapping when valid', async () => {
    const user = userEvent.setup();
    render(
      <ColumnMapper
        headers={sampleHeaders}
        preview={samplePreview}
        onMappingComplete={mockOnMappingComplete}
      />
    );

    const continueButton = screen.getByRole('button', { name: /continue/i });
    await user.click(continueButton);

    await waitFor(() => {
      expect(mockOnMappingComplete).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'email_address',
          firstName: 'first',
        })
      );
    });
  });
});
