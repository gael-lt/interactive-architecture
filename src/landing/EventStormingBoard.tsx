import {
	type DefaultEdgeOptions,
	MarkerType,
	type NodeTypes,
	Panel,
	ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { coffeeShopUseCases } from "./coffeeShopUseCases.ts";
import styles from "./EventStormingBoard.module.css";
import {
	connectReactions,
	layOutEventStorming,
	type StickyKind,
} from "./eventStormingLayout.ts";
import noteStyles from "./StickyNote.module.css";
import { StickyNote } from "./StickyNote.tsx";
import { stickyKindLabels } from "./stickyKindLabels.ts";

const NODE_TYPES: NodeTypes = { sticky: StickyNote };
const EDGE_OPTIONS: DefaultEdgeOptions = {
	type: "straight",
	markerEnd: { type: MarkerType.ArrowClosed },
};
const nodes = layOutEventStorming(coffeeShopUseCases);
const edges = connectReactions(coffeeShopUseCases);
const stickyKinds = Object.keys(stickyKindLabels) as StickyKind[];

function ColorKey() {
	return (
		<ul className={styles.colorKey}>
			{stickyKinds.map((kind) => (
				<li key={kind}>
					<span className={`${noteStyles.swatch} ${noteStyles[kind]}`} />
					{stickyKindLabels[kind]}
				</li>
			))}
		</ul>
	);
}

export function EventStormingBoard() {
	return (
		<section
			className={styles.frame}
			aria-label="Event storming of the coffee shop"
			// biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users must be able to scroll the board
			tabIndex={0}
		>
			<div className={styles.canvas}>
				<ReactFlow
					defaultNodes={nodes}
					defaultEdges={edges}
					nodeTypes={NODE_TYPES}
					defaultEdgeOptions={EDGE_OPTIONS}
					defaultMarkerColor={null}
					nodesDraggable={false}
					nodesConnectable={false}
					nodesFocusable={false}
					edgesFocusable={false}
					elementsSelectable={false}
					panOnDrag={false}
					zoomOnScroll={false}
					zoomOnPinch={false}
					zoomOnDoubleClick={false}
					preventScrolling={false}
				>
					<Panel position="top-right">
						<ColorKey />
					</Panel>
				</ReactFlow>
			</div>
		</section>
	);
}
