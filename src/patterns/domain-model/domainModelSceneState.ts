import type { PatternRecording } from "../../simulation/types.ts";
import type {
	DomainModelEvent,
	DomainModelSceneState,
	DomainModelSnapshot,
} from "./types.ts";

export function projectDomainModelScene(
	recording: PatternRecording<DomainModelEvent, DomainModelSnapshot>,
	cursor: number,
): DomainModelSceneState {
	const initialState: DomainModelSceneState = {
		...recording.initialSnapshot,
		history: [],
		activeComponentIds: [],
	};
	return recording.timeline.events
		.slice(0, Math.max(0, cursor))
		.reduce(applyEvent, initialState);
}

function applyEvent(
	state: DomainModelSceneState,
	event: DomainModelEvent,
): DomainModelSceneState {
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
}: DomainModelEvent): Partial<DomainModelSnapshot> {
	switch (payload.kind) {
		case "ChangeRequested":
			return { lastAnswer: null };
		case "ItemChanged":
			return { item: payload.item };
		case "AnswerReceived":
			return {
				lastAnswer: { clientId: payload.clientId, answer: payload.answer },
			};
		default:
			return {};
	}
}
