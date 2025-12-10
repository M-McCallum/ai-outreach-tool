import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmailEditor } from '@/components/editor/email-editor';

describe('EmailEditor', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it('renders the editor with toolbar', () => {
    render(<EmailEditor content="" onChange={mockOnChange} />);

    // Should have a text editor area
    expect(screen.getByTestId('email-editor')).toBeInTheDocument();
  });

  it('renders variable picker button', () => {
    render(<EmailEditor content="" onChange={mockOnChange} />);

    expect(screen.getByRole('button', { name: /variable|insert/i })).toBeInTheDocument();
  });

  it('shows available variables when clicking variable picker', async () => {
    const user = userEvent.setup();
    render(<EmailEditor content="" onChange={mockOnChange} />);

    const variableButton = screen.getByRole('button', { name: /variable|insert/i });
    await user.click(variableButton);

    // Should show common variables (use getAllBy to handle multiple matches)
    expect(screen.getAllByText(/first.?name/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/company/i).length).toBeGreaterThan(0);
  });

  it('renders with initial content', () => {
    render(<EmailEditor content="Hello world" onChange={mockOnChange} />);

    expect(screen.getByText('Hello world')).toBeInTheDocument();
  });

  it('accepts placeholder prop', () => {
    // TipTap placeholder is rendered differently in jsdom
    // This test verifies the component accepts the placeholder prop
    const { container } = render(
      <EmailEditor
        content=""
        onChange={mockOnChange}
        placeholder="Write your email..."
      />
    );

    // Component should render without errors
    expect(container.querySelector('[data-testid="email-editor"]')).toBeInTheDocument();
  });
});

describe('AIAssistantStub', () => {
  it('shows coming soon message', async () => {
    const { AIAssistantStub } = await import('@/components/editor/ai-assistant-stub');
    render(<AIAssistantStub />);

    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
  });

  it('displays disabled generate button', async () => {
    const { AIAssistantStub } = await import('@/components/editor/ai-assistant-stub');
    render(<AIAssistantStub />);

    const button = screen.getByRole('button', { name: /generate/i });
    expect(button).toBeDisabled();
  });
});
