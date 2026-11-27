# ADR 0002: Use logical time for deterministic playback

- **Status:** Accepted

## Context

Domain operations may be asynchronous, and their wall-clock completion times vary between executions. Playback needs stable ordering, reproducible seeks, manual stepping, and variable-speed autoplay without changing event outcomes.

## Decision

Record presentation timing on semantic events instead of measuring it during playback. Pattern adapters assign non-negative integer logical `time` and `duration` values, stable IDs, and unique sequence numbers. `createTimeline` validates events, orders them by time and then sequence, and derives the timeline end from the latest event finish.

`PlaybackController` maintains both logical time and an event cursor. Time-based playback and seek set the cursor to include events whose start time is at or before the current time. A scheduler only reports elapsed presentation time; autoplay multiplies that elapsed time by the selected speed. Manual Next jumps to the next event start time, while End separately advances to the timeline end after the final event.

## Consequences

- The same recording produces the same event order and scene at every cursor.
- Seek, replay, and speed changes do not depend on domain latency or wall-clock scheduling.
- Adapters own teaching pace and duration; the generic controller owns navigation.
- Events sharing a start time form one atomic manual step.
- The final event remains current for its duration, which is why the last Next is followed by a distinct End action.

See [Simulation and playback](../simulation.md).
