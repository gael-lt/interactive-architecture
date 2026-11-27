# ADR 0001: Separate domain execution from presentation

- **Status:** Accepted

## Context

The application must demonstrate real architecture-pattern implementations while allowing users to pause, rewind, seek, and replay their observable interactions. If React components or playback controls execute domain methods directly, viewing history can repeat side effects and couple each pattern to the canvas.

## Decision

Keep executable pattern implementations under `src/domain/`, independent of React and the timeline. Domain components report occurrences through an injected `DomainFactObserver`; the shared `ObservedComponent` base provides this boundary.

For each pattern, a `PatternDefinition` supplies four ports:

1. construct the live domain graph;
2. capture its original initial snapshot;
3. adapt one execution's facts into semantic events;
4. project a recording and cursor into scene state.

`PlaybackSession` executes each accepted action once. Adapters and projectors are pure transformation boundaries, and `ArchitecturePatternDiagram` renders only projected state plus callbacks that request new actions.

## Consequences

- Domain behavior is not re-executed by rendering or playback.
- Patterns can share the generic recording, timeline, controls, and visualization machinery.
- The live domain graph and historical scene state remain distinct.
- Every pattern must define facts, an adapter, an initial snapshot, and a projector; observation is an explicit part of its design.
- Component IDs and event payloads form the contract between domain observations and presentation.

See [Architecture](../architecture.md) and [Simulation and playback](../simulation.md).
