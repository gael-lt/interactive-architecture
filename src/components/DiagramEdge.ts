import {useMemo} from 'react';
import type {Edge} from '@xyflow/react';

export type DiagramEdge = {color: string};

export function useAnimatedEdge(
  edges: Edge<DiagramEdge>[],
  pausedNodeId: string | null,
): Edge<DiagramEdge>[] {
  return useMemo(
    () =>
      edges.map(edge => {
        const focused = pausedNodeId !== null && (edge.source === pausedNodeId || edge.target === pausedNodeId);
        const color = (edge.data as DiagramEdge).color;
        const stroke = focused ? `var(--${color})` : `var(--${color}-muted)`;
        return {
          ...edge,
          animated: focused,
          style: {strokeDasharray: '5 5', stroke},
        };
      }),
    [edges, pausedNodeId],
  );
}
