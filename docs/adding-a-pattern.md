# Adding a pattern

A new pattern extends the application through the existing `PatternDefinition` and `PatternConfig` contracts. The generic session, timeline, controls, and renderer should not need pattern-specific branches.

## 1. Implement the domain

Create `src/domain/<pattern>/` with real TypeScript implementations of the pattern's components and messages.

- Inject dependencies rather than constructing hidden collaborators inside domain components.
- Extend `ObservedComponent<TFact>` or otherwise accept a `DomainFactObserver<TFact>`.
- Emit a discriminated-union fact at each observable interaction, and for each decision a component makes. Facts describe domain occurrences; they do not contain timeline positions or React data.
- Keep action methods awaitable so the session records the complete execution.
- Inject nondeterministic dependencies when necessary. For example, Query Bus handlers receive a random source, and the scenario supplies a deterministic value.

Put genuinely shared domain values under `src/domain/shared/`; keep pattern-specific facts and messages in the pattern's domain directory.

## 2. Define pattern types

Create `src/patterns/<pattern>/types.ts` with:

- stable component IDs shared by the graph, adapters, explanations, and node data;
- a graph interface extending `PatternGraph` and exposing the domain objects actions need;
- a `SemanticEvent` alias parameterized by the fact kind and payload;
- an initial snapshot type containing the state needed by the projection;
- a scene-state type extending `PatternSceneState` with display-specific state.

Snapshot and scene data should be independent of mutable live-domain internals. Clone mutable entities when capturing or projecting them.

## 3. Wire the scenario and actions

In `<pattern>Scenario.ts`:

- implement `createGraph(observe)` by constructing and connecting the real domain objects;
- return `components` and `edges` descriptors whose IDs and type names match the custom nodes;
- expose user operations as `PatternAction<TGraph>` objects or factories;
- implement `captureInitialSnapshot(graph)` before any action has run.

Actions should call domain methods only. They must not create semantic events, advance playback, or update React state.

## 4. Adapt facts into semantic events

In `<pattern>Adapter.ts`, implement a pure `adapt(facts, context)` function.

For every fact, assign:

- a stable ID that is unique across the cumulative recording;
- `sequence = context.firstSequence + index` (or another unique, stable ordering);
- non-negative integer logical `time` and `duration` derived from `context.startTime`;
- the fact `kind` and an immutable event `payload`;
- `subjectIds` containing only declared component IDs, with the component that speaks first;
- an `explanationId` understood by the pattern's explanations;
- `causedBy` when the event has a causal predecessor.

Use `context.actionId` to prevent collisions between actions. Do not use wall-clock time. Clone nested mutable fact data when necessary so later domain mutations cannot rewrite history.

## 5. Write the pure projector

In `<pattern>SceneState.ts`, implement `project(recording, cursor)`:

1. Clamp the cursor to the available event range.
2. Create fresh scene state from `recording.initialSnapshot`.
3. Apply only events before the cursor, in timeline order.
4. Return new objects and arrays rather than mutating the snapshot, recording, events, or prior state.
5. Set `history` to applied events, `currentEvent` to the last applied event, and `activeComponentIds` from that event.

The projector must not read or execute the live graph. Reset, seek, and replay rely on recomputing any cursor from the same original initial snapshot.

## 6. Assemble the definition

In `index.ts`, export a `PatternDefinition<TGraph, TFact, TEvent, TSnapshot, TSceneState>` containing `createGraph`, `captureInitialSnapshot`, `adapt`, and `project`. Also export the actions, explanations, and public pattern types needed by the diagram.

`PlaybackSession` supplies the shared behavior: one execution per action, cumulative append, automatic first step, live-end gating, and non-destructive manual playback.

## 7. Add the visual pattern

Under `src/patterns/<pattern>/`:

- create custom React Flow node components and co-located CSS Modules, including the handles required by the edges;
- create intro content and explanations for every event kind, with a valid tooltip `anchorId` and a history `summary`;
- end the intro with `TradeOffs`, and add the pattern's sources to `src/patterns/patternSources.ts`;
- write the steps according to the [explanation strategy](explanation-strategy.md);
- create `<Pattern>PatternDiagram.tsx` and a `PatternConfig` that maps `nodeTypes`, the definition, intro, explanations, and node data;
- pass projected values and action callbacks through `getNodeData`, using `disabled: !canStartAction` for action controls.

Use the shared `ArchitecturePatternDiagram`; do not create a second playback implementation in a node or scene component.

## 8. Register the pattern

Add an entry to `patternRegistry` in `src/patterns/registry.ts` and extend the entry ID union. Provide its `id`, `track`, `path`, `label`, `title`, and scene component. Routes, sidebar navigation, and page titles are generated from this registry. Change `defaultPatternPath` only if the new pattern should be the landing page.

## 9. Exercise the contracts

Add focused tests for domain behavior and emitted facts, adapter IDs and timing, projection at forward and backward cursors, and node interactions where useful. Preserve the central invariants: playback never re-executes actions, simultaneous events step atomically, the final event requires End, and new actions append only at the live end.

Use `just test` for the unit and component suite and `just verify` for the full project workflow.
