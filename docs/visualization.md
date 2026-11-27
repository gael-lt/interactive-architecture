# Visualization

## Generic renderer, pattern-specific configuration

`src/visualization/ArchitecturePatternDiagram.tsx` owns one `PlaybackSession` per pattern configuration and exposes its snapshots to React with `useSyncExternalStore`. Activating or deactivating the view activates or pauses the session.

A pattern supplies a `PatternConfig` containing:

- `definition`: the graph, snapshot, adapter, and projector contract;
- `nodeTypes`: React Flow node type names mapped to React components;
- `intro`: content shown before there is a current explanation;
- `getExplanation(event)`: tooltip, detailed content, history summary, and anchor node;
- `getNodeData(componentId, context)`: pattern-specific props derived from the live graph, projected scene, action availability, and `startAction`.

Node components should invoke the supplied actions rather than executing domain objects themselves. The session controls recording and disables action callbacks through `canStartAction` when the live-end requirement is not met.

## From scene state to the diagram

The graph descriptors become React Flow nodes and dashed edges. On every relevant session update, the renderer:

1. calls `getNodeData` for each node;
2. marks nodes whose IDs occur in `sceneState.activeComponentIds` as active;
3. marks an edge active when both its source and target are active, enabling its active styling and animation;
4. derives the current explanation and applied-event history from semantic events;
5. passes the current semantic event and manual stepping state to `ExplainTooltip`.

The current event supplies `activeComponentIds` and the explanation anchor. At completed playback, the generic renderer hides the current-event tooltip and detailed explanation, while the projected history remains available.

## React Flow and ELK

The renderer is wrapped in `ReactFlowProvider`. React Flow supplies the interactive canvas, pan and zoom, custom nodes, edges, handles, and viewport state. Nodes are not draggable and edges are not selectable.

`useElkLayout.ts` uses ELK's layered algorithm, directed right, to calculate node positions asynchronously. It uses measured node dimensions when available and fallback dimensions otherwise. The diagram stays hidden until layout finishes, then React Flow fits the positioned graph into the viewport. Layout is independent of playback: moving the cursor changes node data and active styling, not the graph layout.

## Explanations and details

`ExplainTooltip` positions the current event's short explanation above its `anchorId` node using the React Flow viewport transform. It also provides the same Next/End action as the main controls.

`DetailPanel` shows the pattern intro when there is no current explanation, otherwise the event's detailed explanation. `EventHistory` lists only events applied at the current cursor, with kind, logical start time, and summary. Manual stepping therefore advances the diagram and its explanatory history together.

## Styling and motion

Component and node styles use co-located **CSS Modules** (`*.module.css`). Shared colors, backgrounds, typography, and other tokens live in `src/styles/main.css`; global resets live in `src/styles/reset.css`. Pattern-specific colors and shared explanation styles are also CSS Modules.

The diagram reads `prefers-reduced-motion` through `useReducedMotion` and exposes it as `data-reduced-motion`. CSS disables animations and transitions when reduced motion is requested. Playback timing and event semantics are unchanged by visual motion preferences.
