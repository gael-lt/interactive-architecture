# Architecture

## Purpose

The application separates **what the domain did** from **how the user explores it**. Domain code executes real behavior; the simulation records that behavior; pattern-specific projections turn the recording into display state; React renders the result.

## Layers

| Path                 | Responsibility                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/domain/`        | Executable pattern implementations and shared domain values. Components emit domain facts through an injected observer. |
| `src/simulation/`    | Generic semantic-event, timeline, recording, and playback types. No pattern-specific rendering logic.                   |
| `src/patterns/`      | Scenario wiring, actions, fact adapters, snapshots, pure scene projections, explanations, and pattern-specific nodes.   |
| `src/components/`    | Application shell, shared UI, and `PlaybackSession`, which coordinates recording with playback.                         |
| `src/landing/`       | Landing page, including the event storming of the coffee shop.                                                          |
| `src/visualization/` | Generic React Flow renderer, ELK layout, tooltip, and diagram styling.                                                  |

`ObservedComponent` in `src/domain/shared/ObservedComponent.ts` supplies the observation boundary. Its protected `emit` method reports a `DomainFact`; domain components do not need to know about timelines or React.

## Execution pipeline

1. **Construct the live graph.** A pattern's `createGraph` builds real domain objects and gives them one fact observer. It also describes the components and edges used by the diagram.
2. **Capture the original initial snapshot.** `PlaybackSession` calls `captureInitialSnapshot` once, before any action, and stores it in an empty recording.
3. **Execute an action once.** A `PatternAction` invokes asynchronous domain methods on the live graph. The session collects the emitted facts while that action runs.
4. **Adapt facts to semantic events.** The pattern's pure `adapt` function adds stable IDs, sequence numbers, logical times, durations, subject IDs, causality, and explanation IDs.
5. **Append to a deterministic timeline.** The session preserves earlier events and creates a new timeline containing the old and new events. `createTimeline` validates and orders them.
6. **Project scene state purely.** The pattern's `project` function starts from the original initial snapshot and applies the event prefix selected by the playback cursor. It does not call the domain graph.
7. **Render the projection.** `ArchitecturePatternDiagram` maps scene state and action callbacks into node data, active components, explanations, and controls.

The important distinction is between the **live graph**, which reflects all executed actions, and the **projected scene**, which may show any historical cursor. Playback changes only the cursor and projection.

## The pattern contract

`PatternDefinition` in `src/patterns/types.ts` is the integration port between a pattern and the generic session:

- `createGraph(observe)` constructs domain objects plus graph descriptors.
- `captureInitialSnapshot(graph)` captures the projection's original starting state.
- `adapt(facts, context)` converts one action's facts into semantic events.
- `project(recording, cursor)` derives scene state from the snapshot and events before the cursor.

`PatternGraph` supplies `components` and `edges`. `PatternSceneState` supplies `currentEvent`, applied `history`, and `activeComponentIds`; patterns extend it with display-specific state such as database items or a query result.

## Anatomy of a pattern module

Using Command Bus as the example:

| File                           | Role                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `commandBusScenario.ts`        | Build the graph, expose user actions, capture the initial snapshot.            |
| `commandBusAdapter.ts`         | Convert `CommandBusFact` values into timed `CommandBusEvent` values.           |
| `commandBusSceneState.ts`      | Purely project a recording at a cursor.                                        |
| `types.ts`                     | Component IDs and graph, event, snapshot, and scene types.                     |
| `index.ts`                     | Assemble and export the `PatternDefinition`.                                   |
| `commandBusExplanations.tsx`   | Explain each event kind and choose its tooltip anchor.                         |
| `CommandBusPatternDiagram.tsx` | Supply node types, intro, explanations, and node data to the generic renderer. |
| `*Node.tsx` and `*.module.css` | Pattern-specific React Flow nodes and scoped styles.                           |

The other pattern modules follow the same structure.

## Registry and routing

`src/patterns/registry.ts` is the single catalog of patterns. Each entry defines an `id`, sidebar `track` (`journey` or `patterns`), URL `path`, sidebar `label`, page `title`, landing page `summary`, and scene component.

`App.tsx` creates routes from `patternRegistry`; `Layout.tsx` uses the same entries for navigation and titles. `/` shows the landing page, and unknown paths redirect to it. The landing page lists every entry with its `summary`. Adding a registry entry therefore wires both routing and navigation without separate route or sidebar lists.
