import { describe, expect, it } from "vitest";
import type { Shape } from "../shared/Shape.ts";
import { Database } from "./Database.ts";
import { ReadItemController } from "./ReadItemController.ts";
import { TransactionScriptClient } from "./TransactionScriptClient.ts";
import type { TransactionScriptFact } from "./types.ts";
import { UpdateItemController } from "./UpdateItemController.ts";

function createScenario(facts: TransactionScriptFact[] = []) {
	const observe = (fact: TransactionScriptFact) => facts.push(fact);
	const database = new Database(
		[{ id: "item-1", shape: "square", color: "teal" }],
		observe,
	);
	const updateController = new UpdateItemController(database, observe);
	const readController = new ReadItemController(database, observe);
	const client = new TransactionScriptClient(
		updateController,
		readController,
		observe,
	);
	return { client, database };
}

describe("TransactionScript", () => {
	it("reads an item through the complete transaction", async () => {
		const facts: TransactionScriptFact[] = [];
		const { client } = createScenario(facts);

		const result = await client.getItem("item-1");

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
		const { client } = createScenario();

		await expect(client.getItem("unknown")).resolves.toBeUndefined();
	});

	it("persists an update through the complete transaction", async () => {
		const facts: TransactionScriptFact[] = [];
		const { client, database } = createScenario(facts);

		await client.updateItem("item-1", "circle", "emerald");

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
		const { client, database } = createScenario();

		await expect(
			client.updateItem("item-1", "hexagon" as Shape, "emerald"),
		).rejects.toThrow("Invalid shape: hexagon");
		await expect(database.getItem("item-1")).resolves.toMatchObject({
			shape: "square",
			color: "teal",
		});
	});

	it("rejects an invalid color without persisting it", async () => {
		const { client, database } = createScenario();

		await expect(
			client.updateItem(
				"item-1",
				"circle",
				"chartreuse" as Parameters<TransactionScriptClient["updateItem"]>[2],
			),
		).rejects.toThrow("Invalid color: chartreuse");
		await expect(database.getItem("item-1")).resolves.toMatchObject({
			shape: "square",
			color: "teal",
		});
	});
});
