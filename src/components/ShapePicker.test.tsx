import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShapePicker } from './ShapePicker';
import { SHAPES, type Shape } from '../domain/shared/Shape.ts';

describe('ShapePicker', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders one button for every shape', () => {
    render(<ShapePicker value="square" onChange={() => undefined} />);

    SHAPES.forEach((shape) => {
      expect(screen.getByRole('option', { name: shape })).toBeInTheDocument();
    });
  });

  it('calls onChange with the clicked shape', async () => {
    const calls: Shape[] = [];
    const user = userEvent.setup();
    render(
      <ShapePicker value="square" onChange={(shape) => calls.push(shape)} />,
    );

    await user.click(screen.getByRole('option', { name: 'circle' }));

    expect(calls).toEqual(['circle']);
  });

  it('does not call onChange when the already-selected shape is clicked', async () => {
    const calls: Shape[] = [];
    const user = userEvent.setup();
    render(
      <ShapePicker value="square" onChange={(shape) => calls.push(shape)} />,
    );

    await user.click(screen.getByRole('option', { name: 'square' }));

    expect(calls).toEqual([]);
  });

  it.each(SHAPES)(
    'exposes the selected state of %s as a data attribute',
    (shape: Shape) => {
      render(<ShapePicker value={shape} onChange={() => undefined} />);

      const button = screen.getByRole('option', { name: shape });
      expect(button).toHaveAttribute('data-selected', 'true');
    },
  );

  it('disables every shape and ignores clicks while disabled', async () => {
    const calls: Shape[] = [];
    const user = userEvent.setup();
    render(<ShapePicker value="square" onChange={(shape) => calls.push(shape)} disabled />);

    const option = screen.getByRole('option', { name: 'circle' });
    expect(option).toBeDisabled();
    await user.click(option);

    expect(calls).toEqual([]);
  });

  it('exposes unselected state as a data attribute for non-selected shapes', () => {
    render(<ShapePicker value="square" onChange={() => undefined} />);

    SHAPES.filter((shape) => shape !== 'square').forEach((shape) => {
      const button = screen.getByRole('option', { name: shape });
      expect(button).toHaveAttribute('data-selected', 'false');
    });
  });
});
