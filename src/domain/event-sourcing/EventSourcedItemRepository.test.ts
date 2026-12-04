import { describe, expect, it } from "vitest";
import { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import { EventSourcedItemRepository } from "./EventSourcedItemRepository.ts";
import { ItemCreated } from "./ItemCreated.ts";
import { ItemEventStore } from "./ItemEventStore.ts";

const created = new ItemCreated("item-1", "square", "teal");
const changed = new ColorHasChanged("item-1", "rose");

describe("EventSourcedItemRepository", () => {
	it("rebuilds the latest state from every event", async () => {
		const items = new EventSourcedItemRepository(new ItemEventStore([created]));

		await items.record(changed);

		expect(await items.get("item-1")).toEqual({
			id: "item-1",
			shape: "square",
			color: "rose",
		});
	});

	it("rebuilds a past state", async () => {
		const store = new ItemEventStore([created, changed]);
		const items = new EventSourcedItemRepository(store);

		expect(await items.get("item-1", 1)).toMatchObject({ color: "teal" });
		expect(store.captureEvents()).toEqual([created, changed]);
	});

	it("finds nothing before the item was created", async () => {
		const other = new ItemCreated("item-2", "circle", "sky");
		const items = new EventSourcedItemRepository(
			new ItemEventStore([other, created]),
		);

		expect(await items.get("item-1", 1)).toBeUndefined();
	});
});
