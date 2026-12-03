import type {
	LogicalTime,
	SemanticEvent,
	Timeline,
	TimelineStep,
} from "./types.ts";

export function createTimeline<TEvent extends SemanticEvent>(
	events: readonly TEvent[],
): Timeline<TEvent> {
	const ids = new Set<string>();
	const sequences = new Set<number>();

	for (const event of events) {
		validateEvent(event, ids, sequences);
		ids.add(event.id);
		sequences.add(event.sequence);
	}

	const orderedEvents = [...events].sort(
		(left, right) => left.time - right.time || left.sequence - right.sequence,
	);
	const end = orderedEvents.reduce(
		(latest, event) => Math.max(latest, event.time + event.duration),
		0,
	);

	return { events: orderedEvents, end };
}

function validateEvent(
	event: SemanticEvent,
	ids: ReadonlySet<string>,
	sequences: ReadonlySet<number>,
): void {
	if (!event.id) {
		throw new Error("Semantic events require a stable ID");
	}
	if (ids.has(event.id)) {
		throw new Error(`Duplicate semantic event ID: ${event.id}`);
	}
	if (sequences.has(event.sequence)) {
		throw new Error(`Duplicate semantic event sequence: ${event.sequence}`);
	}
	if (!isNonNegativeInteger(event.time)) {
		throw new Error(`Invalid logical time for event ${event.id}`);
	}
	if (!isNonNegativeInteger(event.sequence)) {
		throw new Error(`Invalid sequence for event ${event.id}`);
	}
	if (!isNonNegativeInteger(event.duration)) {
		throw new Error(`Invalid duration for event ${event.id}`);
	}
}

function isNonNegativeInteger(value: number): boolean {
	return Number.isInteger(value) && value >= 0;
}

export function getNextStep<TEvent extends SemanticEvent>(
	timeline: Timeline<TEvent>,
	cursor: number,
): TimelineStep<TEvent> | undefined {
	const nextEvent = timeline.events[cursor];
	if (!nextEvent) {
		return undefined;
	}

	let nextCursor = cursor + 1;
	while (timeline.events[nextCursor]?.time === nextEvent.time) {
		nextCursor += 1;
	}

	return {
		time: nextEvent.time,
		events: timeline.events.slice(cursor, nextCursor),
		nextCursor,
	};
}

export function getPreviousStep<TEvent extends SemanticEvent>(
	timeline: Timeline<TEvent>,
	cursor: number,
	earliestCursor = 0,
): TimelineStep<TEvent> | undefined {
	const currentStepStart = findStepStart(timeline, cursor);
	if (currentStepStart <= earliestCursor) {
		return undefined;
	}
	return getNextStep(timeline, findStepStart(timeline, currentStepStart));
}

function findStepStart(timeline: Timeline, cursor: number): number {
	const lastAppliedEvent = timeline.events[cursor - 1];
	return timeline.events.findIndex(
		(event) => event.time === lastAppliedEvent?.time,
	);
}

export function findCursorAtTime<TEvent extends SemanticEvent>(
	timeline: Timeline<TEvent>,
	time: LogicalTime,
): number {
	let cursor = 0;
	while (
		cursor < timeline.events.length &&
		(timeline.events[cursor]?.time ?? Number.POSITIVE_INFINITY) <= time
	) {
		cursor += 1;
	}
	return cursor;
}
