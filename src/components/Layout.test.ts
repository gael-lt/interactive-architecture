import { describe, it, expect } from 'vitest';
import { PATTERN_ACCENTS } from './layoutTypes.ts';

describe('Layout', () => {
  it('maps command-bus route to cyan', () => {

    // given
    const pattern = '/command-bus';

    // when
    const patternAccent = PATTERN_ACCENTS[pattern];

    // then
    expect(patternAccent).toBe('cyan');
  });

  it('maps event-bus route to blue', () => {
    // given
    const pattern = '/event-bus';

    // when
    const patternAccent = PATTERN_ACCENTS[pattern];

    // then
    expect(patternAccent).toBe('blue');
  });

  it('maps query-bus route to orange', () => {
    // given
    const pattern = '/query-bus';

    // when
    const patternAccent = PATTERN_ACCENTS[pattern];

    // then
    expect(patternAccent).toBe('orange');
  });
});
