# ADR 0003: Keep cumulative recordings

- **Status:** Accepted

## Context

Users can trigger several actions in one pattern and explore the resulting history. Replacing the timeline after every action would lose earlier interactions. Recapturing the initial state after actions or during Reset would make backward projection depend on mutable live state and could produce different results at the same cursor.

## Decision

Maintain one cumulative `PatternRecording` per session. Capture `initialSnapshot` once, before the first action, and append each successful action's adapted events to the existing timeline. Keep the live domain graph persistent so later actions build on earlier domain execution.

Derive every displayed scene by applying the event prefix before the playback cursor to that original snapshot. Reset, seek, and replay change only playback position; they preserve the recording and never execute actions again.

Permit a new action only when the timeline is empty or playback is completed at the live end. After appending, preserve the previous playback position and step into the first new event.

## Consequences

- Any cursor in the full action history is reproducible from one stable starting point.
- Reset means rewind, not clear; Replay reuses the same events.
- Historical viewing cannot be used as a branch point for new domain execution.
- Later actions extend the timeline after the existing end rather than rewriting earlier events.
- Projectors must treat snapshots, events, and prior scene states as immutable.

See [Simulation and playback](../simulation.md).
