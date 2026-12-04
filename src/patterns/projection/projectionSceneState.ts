import type { PatternRecording } from "../../simulation/types.ts";
import type {
	ProjectionEvent,
	ProjectionSceneState,
	ProjectionSnapshot,
} from "./types.ts";

export function projectProjectionScene(
	recording: PatternRecording<ProjectionEvent, ProjectionSnapshot>,
	cursor: number,
): ProjectionSceneState {
	const initialState: ProjectionSceneState = {
		...recording.initialSnapshot,
		history: [],
		activeComponentIds: [],
	};
	return recording.timeline.events
		.slice(0, Math.max(0, cursor))
		.reduce(applyEvent, initialState);
}

function applyEvent(
	state: ProjectionSceneState,
	event: ProjectionEvent,
): ProjectionSceneState {
	return {
		...state,
		...projectFact(event),
		currentEvent: event,
		history: [...state.history, event],
		activeComponentIds: event.subjectIds,
	};
}

function projectFact({
	payload,
}: ProjectionEvent): Partial<ProjectionSnapshot> {
	switch (payload.kind) {
		case "EventPublished":
		case "ItemsRequested":
			return { foundItemIds: null };
		case "ItemMoved":
			return { groups: payload.groups };
		case "ItemsReceived":
			return { foundItemIds: payload.itemIds };
		default:
			return {};
	}
}
