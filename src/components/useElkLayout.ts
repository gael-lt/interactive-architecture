import ELK, {type ElkExtendedEdge, type ElkNode} from 'elkjs/lib/elk.bundled.js';
import {useLayoutEffect, useState} from 'react';
import {
    type Edge,
    type Node,
    type OnEdgesChange,
    type OnNodesChange,
    useEdgesState,
    useNodesState,
    useReactFlow,
} from '@xyflow/react';

const elk = new ELK();

const ELK_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.layered.spacing.nodeNodeBetweenLayers': '100',
  'elk.spacing.nodeNode': '60',
};

const DEFAULT_WIDTH = 180;
const DEFAULT_HEIGHT = 80;

export async function layoutWithElk<N extends Node>(nodes: N[], edges: Edge[]): Promise<N[]> {
  const children: ElkNode[] = nodes.map((node) => ({
    id: node.id,
    width: node.measured?.width ?? DEFAULT_WIDTH,
    height: node.measured?.height ?? DEFAULT_HEIGHT,
  }));

  const elkEdges: ElkExtendedEdge[] = edges.map((edge) => ({
    id: edge.id,
    sources: [edge.source],
    targets: [edge.target],
  }));

  const layoutResult = await elk.layout({
    id: 'root',
    layoutOptions: ELK_OPTIONS,
    children,
    edges: elkEdges,
  });

  const positionById = new Map<string, {x: number; y: number}>();
  for (const child of layoutResult.children ?? []) {
    positionById.set(child.id, {x: child.x ?? 0, y: child.y ?? 0});
  }

  return nodes.map((node) => ({
    ...node,
    position: positionById.get(node.id) ?? node.position,
  }));
}

export function useElkLayout<N extends Node>(
  initialNodes: N[],
  initialEdges: Edge[],
): {
  nodes: N[];
  edges: Edge[];
  onNodesChange: OnNodesChange<N>;
  onEdgesChange: OnEdgesChange<Edge>;
  laidOut: boolean;
} {
  const [nodes, setNodes, onNodesChange] = useNodesState<N>(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  const [laidOut, setLaidOut] = useState(false);
  const {fitView} = useReactFlow();

  useLayoutEffect(() => {
    let cancelled = false;
    let frameId: number | undefined;
    layoutWithElk(initialNodes, initialEdges)
      .then((positioned) => {
        if (cancelled) return;
        setNodes(positioned);
        setLaidOut(true);
        frameId = window.requestAnimationFrame(() => {
          void fitView();
        });
      })
      .catch((error) => {
        console.error('useElkLayout: ELK layout failed', error);
      });
    return () => {
      cancelled = true;
      if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {nodes, edges, onNodesChange, onEdgesChange, laidOut};
}
