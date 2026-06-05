import {createElement} from 'react';
import {describe, expect, it} from 'vitest';
import {renderToString} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {LogoMark, Layout} from './Layout';

describe('LogoMark', () => {
  it('renders 7 circles (center + 6 outer nodes)', () => {
    const html = renderToString(createElement(LogoMark));
    expect((html.match(/<circle/g) || []).length).toBe(7);
  });

  it('renders 12 lines (6 spokes + 6 ring segments)', () => {
    const html = renderToString(createElement(LogoMark));
    expect((html.match(/<line/g) || []).length).toBe(12);
  });

  it('renders IA text', () => {
    const html = renderToString(createElement(LogoMark));
    expect(html).toContain('IA');
  });
});

describe('Layout sidebar', () => {
  it('displays project name below the logo', () => {
    const html = renderToString(
      createElement(MemoryRouter, {}, createElement(Layout))
    );
    expect(html).toContain('Interactive');
    expect(html).toContain('Architecture');
    expect(html).not.toContain('v0.1');
  });
});
