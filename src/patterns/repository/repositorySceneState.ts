import type { Item, ItemRow } from "../../domain/repository/types.ts";
import type { PatternRecording } from "../../simulation/types.ts";
import type {
	ReadResult,
	RepositoryEvent,
	RepositorySceneState,
	RepositorySnapshot,
} from "./types.ts";

export function projectRepositoryScene(
	recording: PatternRecording<RepositoryEvent, RepositorySnapshot>,
	cursor: number,
): RepositorySceneState {
	const initialState: RepositorySceneState = {
		...recording.initialSnapshot,
		history: [],
		activeComponentIds: [],
	};
	return recording.timeline.events
		.slice(0, Math.max(0, cursor))
		.reduce(applyEvent, initialState);
}

function applyEvent(
	state: RepositorySceneState,
	event: RepositoryEvent,
): RepositorySceneState {
	return {
		...state,
		...projectFact(state, event),
		currentEvent: event,
		history: [...state.history, event],
		activeComponentIds: event.subjectIds,
	};
}

function projectFact(
	state: RepositorySnapshot,
	{ payload }: RepositoryEvent,
): Partial<RepositorySnapshot> {
	switch (payload.kind) {
		case "RequestSent":
			return { lastResult: null };
		case "RowSaved":
			return { rows: saveRow(state.rows, payload.row) };
		case "ItemReceived":
			return { lastResult: toReadResult(payload.item) };
		default:
			return {};
	}
}

function saveRow(
	rows: readonly ItemRow[],
	savedRow: ItemRow,
): readonly ItemRow[] {
	const rowsById = new Map(rows.map((row) => [row.id, row]));
	return [...rowsById.set(savedRow.id, savedRow).values()];
}

function toReadResult(item: Item | undefined): ReadResult {
	return item ? { status: "found", item } : { status: "not-found" };
}
