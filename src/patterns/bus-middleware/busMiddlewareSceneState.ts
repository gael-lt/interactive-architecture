import type { PatternRecording } from "../../simulation/types.ts";
import type { BusMiddlewareEvent, BusMiddlewareSceneState } from "./types.ts";

export function projectBusMiddlewareScene(
	recording: PatternRecording<BusMiddlewareEvent, null>,
	cursor: number,
): BusMiddlewareSceneState {
	const history = recording.timeline.events.slice(0, Math.max(0, cursor));
	const currentEvent = history.at(-1);

	return {
		history,
		currentEvent,
		activeComponentIds: currentEvent?.subjectIds ?? [],
	};
}
