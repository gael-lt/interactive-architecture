import {
	type Edge,
	type Node,
	type OnEdgesChange,
	type OnNodesChange,
	useEdgesState,
	useNodesState,
	useReactFlow,
} from "@xyflow/react";
import type { ElkExtendedEdge, ElkNode } from "elkjs/lib/elk.bundled.js";
import { useEffect, useLayoutEffect, useState } from "react";
import type { PatternComponentSize } from "../patterns/types.ts";
import {
	type ComponentAnchors,
	measureWithRow,
	type Position,
	placeAnchor,
	placeInRow,
} from "./componentRow.ts";

export type ComponentSizes = ReadonlyMap<
	string,
	PatternComponentSize | undefined
>;

const ELK_OPTIONS = {
	"elk.algorithm": "layered",
	"elk.direction": "RIGHT",
	"elk.layered.layering.strategy": "LONGEST_PATH_SOURCE",
	"elk.layered.spacing.nodeNodeBetweenLayers": "100",
	"elk.spacing.nodeNode": "60",
	"elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
	"elk.layered.crossingMinimization.forceNodeModelOrder": "true",
};

const DEFAULT_WIDTH = 180;
const DEFAULT_HEIGHT = 80;

async function loadElk() {
	const { default: ELK } = await import("elkjs/lib/elk.bundled.js");
	return new ELK();
}

export async function layoutWithElk<N extends Node>(
	nodes: N[],
	edges: Edge[],
	sizes: ComponentSizes = new Map(),
	anchors: ComponentAnchors = new Map(),
): Promise<N[]> {
	const measure = (node: N): PatternComponentSize => ({
		width: node.measured?.width ?? sizes.get(node.id)?.width ?? DEFAULT_WIDTH,
		height:
			node.measured?.height ?? sizes.get(node.id)?.height ?? DEFAULT_HEIGHT,
	});
	const findRow = (anchorId: string) =>
		nodes.filter((node) => anchors.get(node.id) === anchorId);
	const findAnchorId = (id: string) => anchors.get(id) ?? id;

	const children: ElkNode[] = nodes
		.filter((node) => !anchors.has(node.id))
		.map((node) => ({
			id: node.id,
			...measureWithRow(measure(node), findRow(node.id).map(measure)),
		}));

	const elkEdges: ElkExtendedEdge[] = edges
		.filter((edge) => findAnchorId(edge.source) !== findAnchorId(edge.target))
		.map((edge) => ({
			id: edge.id,
			sources: [findAnchorId(edge.source)],
			targets: [findAnchorId(edge.target)],
		}));

	const elk = await loadElk();
	const layoutResult = await elk.layout({
		id: "root",
		layoutOptions: ELK_OPTIONS,
		children,
		edges: elkEdges,
	});

	const positionById = new Map<string, Position>();
	for (const child of layoutResult.children ?? []) {
		positionById.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
	}

	const findPosition = (node: N): Position => {
		const anchorId = findAnchorId(node.id);
		const anchor = nodes.find(({ id }) => id === anchorId);
		const origin = positionById.get(anchorId);
		if (!anchor || !origin) {
			return node.position;
		}
		const row = findRow(anchorId);
		const rowSizes = row.map(measure);
		return node === anchor
			? placeAnchor(origin, measure(anchor), rowSizes)
			: placeInRow(origin, measure(anchor), rowSizes, row.indexOf(node));
	};

	return nodes.map((node) => ({ ...node, position: findPosition(node) }));
}

export function useElkLayout<N extends Node>(
	initialNodes: N[],
	initialEdges: Edge[],
	sizes: ComponentSizes,
	anchors: ComponentAnchors,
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
		layoutWithElk(initialNodes, initialEdges, sizes, anchors)
			.then((positioned) => {
				if (cancelled) return;
				setNodes(positioned);
				setLaidOut(true);
			})
			.catch((error) => {
				console.error("useElkLayout: ELK layout failed", error);
			});
		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		if (!laidOut) return;
		void fitView();
	}, [laidOut, fitView]);

	return { nodes, edges, onNodesChange, onEdgesChange, laidOut };
}
