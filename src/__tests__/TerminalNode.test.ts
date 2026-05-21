import { describe, it, expect } from 'vitest';
import { ACCENT_NAMES, ACCENT_COLORS, isValidAccent } from '../components/terminalTypes';

describe('TerminalNode', () => {
  it('recognizes all valid accent names', () => {
    ACCENT_NAMES.forEach(name => {
      expect(isValidAccent(name)).toBe(true);
    });
  });

  it('rejects unknown accent names', () => {
    expect(isValidAccent('pink')).toBe(false);
    expect(isValidAccent('')).toBe(false);
  });

  it('has a hex color entry for every accent name', () => {
    ACCENT_NAMES.forEach(name => {
      expect(ACCENT_COLORS[name]).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });
});
