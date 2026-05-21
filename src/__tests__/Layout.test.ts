import { describe, it, expect } from 'vitest';
import { PATTERN_ACCENTS } from '../components/layoutTypes';

describe('Layout', () => {
  it('maps command-bus route to cyan', () => {
    expect(PATTERN_ACCENTS['/command-bus']).toBe('cyan');
  });

  it('maps event-bus route to blue', () => {
    expect(PATTERN_ACCENTS['/event-bus']).toBe('blue');
  });

  it('maps query-bus route to orange', () => {
    expect(PATTERN_ACCENTS['/query-bus']).toBe('orange');
  });
});
