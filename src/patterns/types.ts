import type {
	DomainFact,
	DomainFactObserver,
} from "../domain/shared/ObservedComponent.ts";
import type {
	PatternRecording,
	RecordingContext,
	SemanticEvent,
} from "../simulation/types.ts";

export type WithPrevious<TData> = TData & { readonly previous?: TData };

export interface PatternComponentSize {
	readonly width: number;
	readonly height: number;
}

export interface PatternComponentDescriptor {
	readonly id: string;
	readonly type: string;
	readonly size?: PatternComponentSize;
	readonly below?: string;
}

export interface PatternEdgeDescriptor {
	readonly id: string;
	readonly source: string;
	readonly target: string;
}

export interface PatternGraph {
	readonly components: readonly PatternComponentDescriptor[];
	readonly edges: readonly PatternEdgeDescriptor[];
}

export interface PatternAction<TGraph> {
	execute(graph: TGraph): Promise<void>;
}

export interface PatternSceneState<
	TEvent extends SemanticEvent = SemanticEvent,
> {
	readonly currentEvent?: TEvent;
	readonly history: readonly TEvent[];
	readonly activeComponentIds: readonly string[];
}

export interface PatternDefinition<
	TGraph extends PatternGraph,
	TFact extends DomainFact,
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
> {
	createGraph(observe: DomainFactObserver<TFact>): TGraph;
	captureInitialSnapshot(graph: TGraph): TSnapshot;
	adapt(facts: readonly TFact[], context: RecordingContext): readonly TEvent[];
	project(
		recording: PatternRecording<TEvent, TSnapshot>,
		cursor: number,
	): TSceneState;
}
