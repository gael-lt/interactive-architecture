import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColorPicker } from './ColorPicker';
import { COLORS, type Color } from '../domain/shared/Color.ts';

describe('ColorPicker', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders one button for every color', () => {
    render(<ColorPicker value="teal" onChange={() => undefined} />);

    COLORS.forEach((color) => {
      expect(screen.getByRole('option', { name: color })).toBeInTheDocument();
    });
  });

  it('calls onChange with the clicked color', async () => {
    const calls: Color[] = [];
    const user = userEvent.setup();
    render(
      <ColorPicker value="teal" onChange={(color) => calls.push(color)} />,
    );

    await user.click(screen.getByRole('option', { name: 'emerald' }));

    expect(calls).toEqual(['emerald']);
  });

  it('does not call onChange when the already-selected color is clicked', async () => {
    const calls: Color[] = [];
    const user = userEvent.setup();
    render(
      <ColorPicker value="teal" onChange={(color) => calls.push(color)} />,
    );

    await user.click(screen.getByRole('option', { name: 'teal' }));

    expect(calls).toEqual([]);
  });

  it.each(COLORS)(
    'exposes the selected state of %s as a data attribute',
    (color: Color) => {
      render(<ColorPicker value={color} onChange={() => undefined} />);

      const button = screen.getByRole('option', { name: color });
      expect(button).toHaveAttribute('data-selected', 'true');
    },
  );

  it('disables every color and ignores clicks while disabled', async () => {
    const calls: Color[] = [];
    const user = userEvent.setup();
    render(<ColorPicker value="teal" onChange={(color) => calls.push(color)} disabled />);

    const option = screen.getByRole('option', { name: 'emerald' });
    expect(option).toBeDisabled();
    await user.click(option);

    expect(calls).toEqual([]);
  });

  it('exposes unselected state as a data attribute for non-selected colors', () => {
    render(<ColorPicker value="teal" onChange={() => undefined} />);

    COLORS.filter((color) => color !== 'teal').forEach((color) => {
      const button = screen.getByRole('option', { name: color });
      expect(button).toHaveAttribute('data-selected', 'false');
    });
  });
});
