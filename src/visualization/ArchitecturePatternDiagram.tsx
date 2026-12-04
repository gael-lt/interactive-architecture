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
import { BELOW_HANDLE_ID, type ComponentAnchors } from "./componentRow.ts";
import { ExplainTooltip } from "./ExplainTooltip.tsx";
import styles from "./PatternDiagram.module.css";
import { SparkEdge } from "./SparkEdge.tsx";
import { findSparkDirection } from "./sparkDirection.ts";
import { type ComponentSizes, useElkLayout } from "./useElkLayout.ts";
import { useRevealComponents } from "./useRevealComponents.ts";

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

const MIN_ZOOM = 0.2;
const EDGE_TYPES: EdgeTypes = { spark: SparkEdge };

function buildNodes(components: readonly PatternComponentDescriptor[]): Node[] {
	return components.map((component) => ({
		id: component.id,
		type: component.type,
		position: { x: 0, y: 0 },
		data: {},
	}));
}

function collectSizes(
	components: readonly PatternComponentDescriptor[],
): ComponentSizes {
	return new Map(components.map((component) => [component.id, component.size]));
}

function collectAnchors(
	components: readonly PatternComponentDescriptor[],
): ComponentAnchors {
	return new Map(
		components.flatMap(({ id, below }) => (below ? [[id, below]] : [])),
	);
}

function buildEdges(
	descriptors: readonly PatternEdgeDescriptor[],
	anchors: ComponentAnchors,
): Edge[] {
	return descriptors.map((edge) => ({
		id: edge.id,
		type: "spark",
		source: edge.source,
		target: edge.target,
		sourceHandle:
			anchors.get(edge.target) === edge.source ? BELOW_HANDLE_ID : undefined,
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

	const { initialNodes, initialEdges, componentSizes, componentAnchors } =
		useMemo(() => {
			const graph = session.getGraph();
			const anchors = collectAnchors(graph.components);
			return {
				initialNodes: buildNodes(graph.components),
				initialEdges: buildEdges(graph.edges, anchors),
				componentSizes: collectSizes(graph.components),
				componentAnchors: anchors,
			};
		}, [session]);

	const {
		nodes: layoutNodes,
		edges: layoutEdges,
		onNodesChange,
		onEdgesChange,
		laidOut,
	} = useElkLayout(
		initialNodes,
		initialEdges,
		componentSizes,
		componentAnchors,
	);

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
	const previousNodeDataContext = useMemo(
		() =>
			spotlightActive
				? { ...nodeDataContext, sceneState: snapshot.previousSceneState }
				: undefined,
		[spotlightActive, nodeDataContext, snapshot.previousSceneState],
	);
	const { revealing, onMoveStart, onRevealSettled } = useRevealComponents(
		spotlightComponentIds,
	);

	const nodes = useMemo(
		() =>
			layoutNodes.map((node) => ({
				...node,
				data: {
					...config.getNodeData(node.id, nodeDataContext),
					previous:
						previousNodeDataContext &&
						config.getNodeData(node.id, previousNodeDataContext),
				},
				className: spotlightComponentIds.includes(node.id)
					? styles.activeNode
					: undefined,
			})),
		[
			layoutNodes,
			nodeDataContext,
			previousNodeDataContext,
			config,
			spotlightComponentIds,
		],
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

	return (
		<div className={styles.patternShell} data-reduced-motion={reducedMotion}>
			<div className={styles.diagramRow}>
				<div
					className={styles.diagramPane}
					data-spotlight={spotlightActive}
					data-revealing={revealing}
					onTransitionEnd={onRevealSettled}
				>
					<ReactFlow
						nodes={nodes}
						edges={edges}
						onNodesChange={onNodesChange}
						onEdgesChange={onEdgesChange}
						onMoveStart={onMoveStart}
						nodeTypes={config.nodeTypes}
						edgeTypes={EDGE_TYPES}
						defaultEdgeOptions={{ selectable: false }}
						fitView
						minZoom={MIN_ZOOM}
						zoomOnScroll
						nodesDraggable={false}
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
								prefersBelow={componentAnchors.has(explanation.anchorId)}
								content={explanation.tooltip}
								isTerminalStep={snapshot.isTerminalStep}
								disabled={!snapshot.canStep}
								canStepBack={snapshot.canStepBack}
								onStep={session.step}
								onStepBack={session.stepBack}
							/>
						) : null}
					</ReactFlow>
				</div>
				<DetailPanel
					collapsed={collapsed}
					onToggle={() => setCollapsed((value) => !value)}
					intro={config.intro}
					explanation={explanation?.detailed}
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
