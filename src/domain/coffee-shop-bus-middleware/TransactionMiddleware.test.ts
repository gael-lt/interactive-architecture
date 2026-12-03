import { describe, expect, it } from "vitest";
import { PickUp } from "../coffee-shop-command-bus/PickUp.ts";
import type { OrderRow } from "../coffee-shop-transaction-script/Order.ts";
import { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import { TransactionMiddleware } from "./TransactionMiddleware.ts";

const readyOrder: OrderRow = {
	id: "order-1",
	customerName: "Ada",
	drinks: ["latte"],
	status: "ready",
};
const pickedUpOrder: OrderRow = { ...readyOrder, status: "picked-up" };

describe("TransactionMiddleware", () => {
	it("keeps the changes of a command that succeeds", async () => {
		const database = new OrderDatabase([readyOrder]);

		await new TransactionMiddleware(database).handle(
			new PickUp("order-1"),
			async () => {
				await database.saveOrder(pickedUpOrder);
				return { kind: "order", order: pickedUpOrder };
			},
		);

		expect(database.captureOrders()).toEqual([pickedUpOrder]);
	});

	it("undoes the changes of a command that is refused", async () => {
		const database = new OrderDatabase([readyOrder]);

		await new TransactionMiddleware(database).handle(
			new PickUp("order-1"),
			async () => {
				await database.saveOrder(pickedUpOrder);
				return { kind: "rejected", reason: "the shop is closed" };
			},
		);

		expect(database.captureOrders()).toEqual([readyOrder]);
	});

	it("undoes the changes of a command that fails", async () => {
		const database = new OrderDatabase([readyOrder]);

		const execution = new TransactionMiddleware(database).handle(
			new PickUp("order-1"),
			async () => {
				await database.saveOrder(pickedUpOrder);
				throw new Error("handler failed");
			},
		);

		await expect(execution).rejects.toThrow("handler failed");
		expect(database.captureOrders()).toEqual([readyOrder]);
	});
});
