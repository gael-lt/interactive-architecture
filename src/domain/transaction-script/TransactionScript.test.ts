import { describe, expect, it } from "vitest";
import type { Shape } from "../shared/Shape.ts";
import { Database } from "./Database.ts";
import { ReadItemClient } from "./ReadItemClient.ts";
import { ReadItemController } from "./ReadItemController.ts";
import type { TransactionScriptFact } from "./types.ts";
import { UpdateItemClient } from "./UpdateItemClient.ts";
import { UpdateItemController } from "./UpdateItemController.ts";

function createScenario(facts: TransactionScriptFact[] = []) {
	const observe = (fact: TransactionScriptFact) => facts.push(fact);
	const database = new Database(
		[{ id: "item-1", shape: "square", color: "teal" }],
		observe,
	);
	const updateController = new UpdateItemController(database, observe);
	const readController = new ReadItemController(database, observe);
	const updateClient = new UpdateItemClient(updateController, observe);
	const readClient = new ReadItemClient(readController, observe);
	return { updateClient, readClient, database };
}

describe("TransactionScript", () => {
	it("reads an item through the complete transaction", async () => {
		const facts: TransactionScriptFact[] = [];
		const { readClient } = createScenario(facts);

		const result = await readClient.getItem("item-1");

		expect(result).toEqual({ id: "item-1", shape: "square", color: "teal" });
		expect(facts.map((fact) => fact.kind)).toEqual([
			"ReadRequested",
			"ReadStarted",
			"ItemRequested",
			"ItemRead",
			"ItemChecked",
			"ReadReturned",
			"ReadCompleted",
		]);
	});

	it("returns undefined for unknown items", async () => {
		const { readClient } = createScenario();

		await expect(readClient.getItem("unknown")).resolves.toBeUndefined();
	});

	it("persists an update through the complete transaction", async () => {
		const facts: TransactionScriptFact[] = [];
		const { updateClient, database } = createScenario(facts);

		await updateClient.updateItem("item-1", "circle", "emerald");

		expect(facts.map((fact) => fact.kind)).toEqual([
			"UpdateRequested",
			"UpdateStarted",
			"UpdateValidated",
			"SaveRequested",
			"ItemSaved",
			"UpdateReturned",
			"UpdateCompleted",
		]);
		await expect(database.getItem("item-1")).resolves.toEqual({
			id: "item-1",
			shape: "circle",
			color: "emerald",
		});
	});

	it("rejects an invalid shape without persisting it", async () => {
		const { updateClient, database } = createScenario();

		await expect(
			updateClient.updateItem("item-1", "hexagon" as Shape, "emerald"),
		).rejects.toThrow("Invalid shape: hexagon");
		await expect(database.getItem("item-1")).resolves.toMatchObject({
			shape: "square",
			color: "teal",
		});
	});

	it("rejects an invalid color without persisting it", async () => {
		const { updateClient, database } = createScenario();

		await expect(
			updateClient.updateItem(
				"item-1",
				"circle",
				"chartreuse" as Parameters<UpdateItemClient["updateItem"]>[2],
			),
		).rejects.toThrow("Invalid color: chartreuse");
		await expect(database.getItem("item-1")).resolves.toMatchObject({
			shape: "square",
			color: "teal",
		});
	});
});
