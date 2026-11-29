import {
	type Edge,
	type EdgeTypes,
	type Node,
	type NodeTypes,
	ReactFlow,
	ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
	type ReactNode,
	useEffect,
	useMemo,
	useState,
	useSyncExternalStore,
} from "react";
import { createBrowserPlaybackScheduler } from "../components/browserPlaybackScheduler.ts";
import { DetailPanel } from "../components/DetailPanel.tsx";
import { PlaybackSession } from "../components/playbackSession.ts";
import { useReducedMotion } from "../components/useReducedMotion.ts";
import type { DomainFact } from "../domain/shared/ObservedComponent.ts";
import type { PatternExplanation } from "../patterns/explanationTypes.ts";
import type {
	PatternAction,
	PatternComponentDescriptor,
	PatternDefinition,
	PatternEdgeDescriptor,
	PatternGraph,
	PatternSceneState,
} from "../patterns/types.ts";
import type { SemanticEvent } from "../simulation/types.ts";
import { ExplainTooltip } from "./ExplainTooltip.tsx";
import styles from "./PatternDiagram.module.css";
import { SparkEdge } from "./SparkEdge.tsx";
import { findSparkDirection } from "./sparkDirection.ts";
import { useElkLayout } from "./useElkLayout.ts";

export interface PatternNodeDataContext<TGraph, TSceneState> {
	readonly graph: TGraph;
	readonly sceneState: TSceneState;
	readonly canStartAction: boolean;
	readonly startAction: (action: PatternAction<TGraph>) => void;
}

export interface PatternConfig<
	TGraph extends PatternGraph,
	TFact extends DomainFact,
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
> {
	readonly definition: PatternDefinition<
		TGraph,
		TFact,
		TEvent,
		TSnapshot,
		TSceneState
	>;
	readonly nodeTypes: NodeTypes;
	readonly intro: ReactNode;
	readonly getExplanation: (event: TEvent) => PatternExplanation;
	readonly getNodeData: (
		componentId: string,
		context: PatternNodeDataContext<TGraph, TSceneState>,
	) => Record<string, unknown>;
}

const NO_SPOTLIGHT_COMPONENTS: readonly string[] = [];

const EDGE_TYPES: EdgeTypes = { spark: SparkEdge };

function buildNodes(components: readonly PatternComponentDescriptor[]): Node[] {
	return components.map((component) => ({
		id: component.id,
		type: component.type,
		position: { x: 0, y: 0 },
		data: {},
	}));
}

function buildEdges(descriptors: readonly PatternEdgeDescriptor[]): Edge[] {
	return descriptors.map((edge) => ({
		id: edge.id,
		type: "spark",
		source: edge.source,
		target: edge.target,
	}));
}

function Inner<
	TGraph extends PatternGraph,
	TFact extends DomainFact,
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
>({
	config,
}: {
	config: PatternConfig<TGraph, TFact, TEvent, TSnapshot, TSceneState>;
}) {
	const session = useMemo(
		() =>
			new PlaybackSession(config.definition, createBrowserPlaybackScheduler()),
		[config],
	);
	const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
	const reducedMotion = useReducedMotion();
	const [collapsed, setCollapsed] = useState(false);

	useEffect(() => {
		session.activate();
		return () => session.deactivate();
	}, [session]);

	const { initialNodes, initialEdges } = useMemo(() => {
		const graph = session.getGraph();
		return {
			initialNodes: buildNodes(graph.components),
			initialEdges: buildEdges(graph.edges),
		};
	}, [session]);

	const {
		nodes: layoutNodes,
		edges: layoutEdges,
		onNodesChange,
		onEdgesChange,
		laidOut,
	} = useElkLayout(initialNodes, initialEdges);

	const nodeDataContext = useMemo(
		() => ({
			graph: session.getGraph(),
			sceneState: snapshot.sceneState,
			canStartAction: snapshot.canStartAction,
			startAction: session.startAction,
		}),
		[session, snapshot.sceneState, snapshot.canStartAction],
	);

	const currentEvent =
		snapshot.playback.status === "completed"
			? undefined
			: snapshot.sceneState.currentEvent;
	const spotlightActive = currentEvent !== undefined;
	const spotlightComponentIds = spotlightActive
		? snapshot.sceneState.activeComponentIds
		: NO_SPOTLIGHT_COMPONENTS;

	const nodes = useMemo(
		() =>
			layoutNodes.map((node) => ({
				...node,
				data: config.getNodeData(node.id, nodeDataContext),
				className: spotlightComponentIds.includes(node.id)
					? styles.activeNode
					: undefined,
			})),
		[layoutNodes, nodeDataContext, config, spotlightComponentIds],
	);

	const edges = useMemo(
		() =>
			layoutEdges.map((edge) => {
				const active =
					spotlightComponentIds.includes(edge.source) &&
					spotlightComponentIds.includes(edge.target);
				return {
					...edge,
					className: active ? styles.activeEdge : undefined,
					data: {
						sparkDirection: findSparkDirection(edge, spotlightComponentIds),
						sparkKey: currentEvent?.id,
					},
				};
			}),
		[layoutEdges, spotlightComponentIds, currentEvent?.id],
	);

	const explanation = useMemo(
		() => (currentEvent ? config.getExplanation(currentEvent) : undefined),
		[currentEvent, config],
	);
	const history = useMemo(
		() =>
			snapshot.sceneState.history.map((event) => {
				const eventExplanation = config.getExplanation(event);
				return {
					id: event.id,
					kind: event.kind,
					time: event.time,
					summary: eventExplanation.summary,
				};
			}),
		[snapshot.sceneState.history, config],
	);

	return (
		<div className={styles.patternShell} data-reduced-motion={reducedMotion}>
			<div className={styles.diagramRow}>
				<div className={styles.diagramPane} data-spotlight={spotlightActive}>
					<ReactFlow
						nodes={nodes}
						edges={edges}
						onNodesChange={onNodesChange}
						onEdgesChange={onEdgesChange}
						nodeTypes={config.nodeTypes}
						edgeTypes={EDGE_TYPES}
						defaultEdgeOptions={{ selectable: false }}
						fitView
						zoomOnScroll
						nodesDraggable={false}
						proOptions={{ hideAttribution: true }}
						className={
							laidOut
								? styles.diagram
								: `${styles.diagram} ${styles.diagramHidden}`
						}
					>
						{currentEvent && explanation ? (
							<ExplainTooltip
								event={currentEvent}
								anchorId={explanation.anchorId}
								content={explanation.tooltip}
								isTerminalStep={snapshot.isTerminalStep}
								disabled={!snapshot.canStep}
								onStep={session.step}
							/>
						) : null}
					</ReactFlow>
				</div>
				<DetailPanel
					collapsed={collapsed}
					onToggle={() => setCollapsed((value) => !value)}
					intro={config.intro}
					explanation={explanation?.detailed}
					history={history}
				/>
			</div>
			{snapshot.error ? (
				<div className={styles.error} role="alert">
					{snapshot.error}
				</div>
			) : null}
		</div>
	);
}

export function ArchitecturePatternDiagram<
	TGraph extends PatternGraph,
	TFact extends DomainFact,
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
>({
	config,
}: {
	config: PatternConfig<TGraph, TFact, TEvent, TSnapshot, TSceneState>;
}) {
	return (
		<ReactFlowProvider>
			<Inner config={config} />
		</ReactFlowProvider>
	);
}
