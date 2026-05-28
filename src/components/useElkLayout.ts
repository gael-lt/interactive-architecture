import ELK, {type ElkNode, type ElkExtendedEdge} from 'elkjs/lib/elk.bundled.js';
import type {Edge, Node} from '@xyflow/react';

const ELK_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.layered.spacing.nodeNodeBetweenLayers': '100',
  'elk.spacing.nodeNode': '60',
};

const DEFAULT_WIDTH = 180;
const DEFAULT_HEIGHT = 80;

export async function layoutWithElk<N extends Node>(nodes: N[], edges: Edge[]): Promise<N[]> {
  const elk = new ELK();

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
