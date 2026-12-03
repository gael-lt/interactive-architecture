import {
	type Edge,
	type Node,
	type OnEdgesChange,
	type OnNodesChange,
	useEdgesState,
	useNodesState,
	useReactFlow,
} from "@xyflow/react";
import ELK, {
	type ElkExtendedEdge,
	type ElkNode,
} from "elkjs/lib/elk.bundled.js";
import { useLayoutEffect, useState } from "react";
import type { PatternComponentSize } from "../patterns/types.ts";

export type ComponentSizes = ReadonlyMap<
	string,
	PatternComponentSize | undefined
>;

const elk = new ELK();

const ELK_OPTIONS = {
	"elk.algorithm": "layered",
	"elk.direction": "RIGHT",
	"elk.layered.spacing.nodeNodeBetweenLayers": "100",
	"elk.spacing.nodeNode": "60",
	"elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
	"elk.layered.crossingMinimization.forceNodeModelOrder": "true",
};

const DEFAULT_WIDTH = 180;
const DEFAULT_HEIGHT = 80;

export async function layoutWithElk<N extends Node>(
	nodes: N[],
	edges: Edge[],
	sizes: ComponentSizes = new Map(),
): Promise<N[]> {
	const children: ElkNode[] = nodes.map((node) => ({
		id: node.id,
		width: node.measured?.width ?? sizes.get(node.id)?.width ?? DEFAULT_WIDTH,
		height:
			node.measured?.height ?? sizes.get(node.id)?.height ?? DEFAULT_HEIGHT,
	}));

	const elkEdges: ElkExtendedEdge[] = edges.map((edge) => ({
		id: edge.id,
		sources: [edge.source],
		targets: [edge.target],
	}));

	const layoutResult = await elk.layout({
		id: "root",
		layoutOptions: ELK_OPTIONS,
		children,
		edges: elkEdges,
	});

	const positionById = new Map<string, { x: number; y: number }>();
	for (const child of layoutResult.children ?? []) {
		positionById.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
	}

	return nodes.map((node) => ({
		...node,
		position: positionById.get(node.id) ?? node.position,
	}));
}

export function useElkLayout<N extends Node>(
	initialNodes: N[],
	initialEdges: Edge[],
	sizes: ComponentSizes,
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
	const { fitView } = useReactFlow();

	// biome-ignore lint/correctness/useExhaustiveDependencies: The initial graph is laid out once; later node changes are handled by React Flow.
	useLayoutEffect(() => {
		let cancelled = false;
		let frameId: number | undefined;
		layoutWithElk(initialNodes, initialEdges, sizes)
			.then((positioned) => {
				if (cancelled) return;
				setNodes(positioned);
				setLaidOut(true);
				frameId = window.requestAnimationFrame(() => {
					void fitView();
				});
			})
			.catch((error) => {
				console.error("useElkLayout: ELK layout failed", error);
			});
		return () => {
			cancelled = true;
			if (frameId !== undefined) window.cancelAnimationFrame(frameId);
		};
	}, []);

	return { nodes, edges, onNodesChange, onEdgesChange, laidOut };
}
