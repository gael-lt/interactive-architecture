import type { Item } from "../repository/types.ts";
import type { ItemEvent } from "./types.ts";

export function replayItem(events: readonly ItemEvent[]): Item | undefined {
	return events.reduce<Item | undefined>(applyEvent, undefined);
}

function applyEvent(
	item: Item | undefined,
	event: ItemEvent,
): Item | undefined {
	if (event.type === "ItemCreated") {
		const { id, shape, color } = event;
		return { id, shape, color };
	}
	return item && { ...item, color: event.color };
}
