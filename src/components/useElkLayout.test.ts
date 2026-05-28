import {describe, expect, it} from 'vitest';
import type {Edge, Node} from '@xyflow/react';
import {layoutWithElk} from './useElkLayout.ts';

describe('layoutWithElk', () => {
  it('lays out a linear chain left-to-right with strictly increasing x', async () => {
    const nodes: Node[] = [
      {id: 'a', position: {x: 0, y: 0}, data: {}},
      {id: 'b', position: {x: 0, y: 0}, data: {}},
      {id: 'c', position: {x: 0, y: 0}, data: {}},
    ];
    const edges: Edge[] = [
      {id: 'a-b', source: 'a', target: 'b'},
      {id: 'b-c', source: 'b', target: 'c'},
    ];

    const result = await layoutWithElk(nodes, edges);

    const xs = result.map((node) => node.position.x);
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[2]);
  });
});
