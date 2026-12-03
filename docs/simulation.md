# Simulation and playback

## One execution, many views

A user action is a recording operation, not a playback operation:

1. `PlaybackSession.startAction` checks that an action may start.
2. The action executes once against the persistent domain graph.
3. The session collects that execution's domain facts.
4. The pattern adapter converts the facts into semantic events using a `RecordingContext` (`actionId`, `firstSequence`, and `startTime`).
5. The session appends those events to the existing recording and automatically steps to the first newly added event.

Later playback never calls `PatternAction.execute` again. **Previous, Next, and End operate on the recording, not on the domain.**

## Recordings and semantic events

A `PatternRecording` contains:

- `initialSnapshot`: the original state captured when the session was constructed, before the first action;
- `timeline`: all recorded semantic events;
- `actionCount`: the number of actions appended to the recording.

The initial snapshot is not recaptured for each action or cursor movement. Every projection therefore has the same original starting point, even though the live domain graph continues to advance as new actions execute.

Each `SemanticEvent` has a stable `id`, unique `sequence`, logical `time` and `duration`, `kind`, `subjectIds`, `payload`, and `explanationId`, plus an optional `causedBy` link. The current adapters preserve fact order, assign 500 ms event durations, space event starts 500 ms apart, and chain `causedBy` through each action. A later action starts 500 ms after the previous timeline end.

## Deterministic timeline

`createTimeline` rejects missing or duplicate IDs, duplicate sequences, and negative or non-integer sequence/time/duration values. It orders events by `time`, then `sequence`, and computes `end` as the latest `time + duration`.

The playback **cursor** is the number of ordered events already applied. This differs from **time**, which is the current logical position in milliseconds.

A pattern projector receives the whole recording and a cursor. It starts with the original initial snapshot and applies only `events[0..cursor)`, producing history, the current event, active component IDs, and pattern-specific display state. Projection is pure and repeatable: the same recording and cursor produce the same scene, and unchanged cursors reuse the projected scene.

## Manual Previous, Next, and End

Manual stepping is deliberately separate from event duration:

- **Next** applies all events at the next start time as one step, advances the cursor past them, sets time to that start time, and leaves playback paused. Current adapters give facts different times, so their steps normally contain one event.
- After the last event is applied, the cursor equals the event count and time remains at the last event's start. In the current scenarios, this holds the final event for its 500 ms duration, and the button changes to **End**.
- **Previous** returns to the preceding step of the current action, moving the cursor and time back together. It is disabled on the action's first step and never reaches into earlier actions.
- **End** advances time to `timeline.end` and marks playback `completed`. It does not add or apply another semantic event.

Recording an action automatically performs the first Next for the newly appended events, so its first event is immediately visible.

## Manual-only interface

The application intentionally exposes no Play, Pause, Reset, Seek, Replay, or speed toolbar. The user starts an action, clicks **Next** through its observable events, can go back with **Previous**, and clicks **End** on the final event. Only then is another action enabled. This keeps the experience focused on deliberately walking through each architecture interaction.

## Starting another action

A new action is accepted only when the session is active, no action is currently recording, and either:

- the timeline is empty; or
- playback is at the **live end**: status `completed`, cursor equal to event count, and time equal to timeline end.

Actions are rejected while recording, while viewing history, and while paused before the end. This gate prevents a new live domain execution from diverging from an older projected position. When accepted at the live end, the action appends to the cumulative recording; earlier events and the original initial snapshot remain unchanged.
