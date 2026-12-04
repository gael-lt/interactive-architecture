import { describe, expect, it } from "vitest";
import { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import { ItemsByColorProjection } from "./ItemsByColorProjection.ts";
import { ItemsByColorReadModel } from "./ItemsByColorReadModel.ts";

function createScenario() {
	const readModel = new ItemsByColorReadModel([
		{ color: "teal", itemIds: ["item-1", "item-2"] },
		{ color: "rose", itemIds: ["item-3"] },
	]);
	return { readModel, projection: new ItemsByColorProjection(readModel) };
}

describe("ItemsByColorProjection", () => {
	it("moves an item to the group of its new color", async () => {
		const { readModel, projection } = createScenario();

		await projection.apply(new ColorHasChanged("item-1", "rose"));

		expect(await readModel.findItems("teal")).toEqual(["item-2"]);
		expect(await readModel.findItems("rose")).toEqual(["item-3", "item-1"]);
	});

	it("drops a group that becomes empty", async () => {
		const { readModel, projection } = createScenario();

		await projection.apply(new ColorHasChanged("item-3", "amber"));

		expect(readModel.captureGroups().map((group) => group.color)).toEqual([
			"teal",
			"amber",
		]);
		expect(await readModel.findItems("rose")).toEqual([]);
	});

	it("keeps one copy when the same event is applied twice", async () => {
		const { readModel, projection } = createScenario();
		const event = new ColorHasChanged("item-1", "rose");

		await projection.apply(event);
		await projection.apply(event);

		expect(await readModel.findItems("rose")).toEqual(["item-3", "item-1"]);
	});
});
