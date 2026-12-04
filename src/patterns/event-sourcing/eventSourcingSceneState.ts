import type { PatternRecording } from "../../simulation/types.ts";
import { describeItem, NO_RESULT } from "./describeItem.ts";
import type {
	EventSourcingEvent,
	EventSourcingSceneState,
	EventSourcingSnapshot,
} from "./types.ts";

export function projectEventSourcingScene(
	recording: PatternRecording<EventSourcingEvent, EventSourcingSnapshot>,
	cursor: number,
): EventSourcingSceneState {
	const initialState: EventSourcingSceneState = {
		...recording.initialSnapshot,
		history: [],
		activeComponentIds: [],
	};
	return recording.timeline.events
		.slice(0, Math.max(0, cursor))
		.reduce(applyEvent, initialState);
}

function applyEvent(
	state: EventSourcingSceneState,
	event: EventSourcingEvent,
): EventSourcingSceneState {
	return {
		...state,
		...projectFact(state, event),
		currentEvent: event,
		history: [...state.history, event],
		activeComponentIds: event.subjectIds,
	};
}

function projectFact(
	{ events }: EventSourcingSnapshot,
	{ payload }: EventSourcingEvent,
): Partial<EventSourcingSnapshot> {
	switch (payload.kind) {
		case "RequestSent":
			return { lastResult: NO_RESULT };
		case "EventAppended":
			return { events: [...events, payload.event] };
		case "ItemReceived":
			return { lastResult: describeItem(payload.item) };
		default:
			return {};
	}
}
