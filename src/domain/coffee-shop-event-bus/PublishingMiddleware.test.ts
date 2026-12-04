import { describe, expect, it } from "vitest";
import { PickUp } from "../coffee-shop-command-bus/PickUp.ts";
import type {
	CoffeeShopFact,
	OrderResult,
} from "../coffee-shop-transaction-script/types.ts";
import { EventBus } from "../event-bus/EventBus.ts";
import { OrderPickedUp } from "./OrderPickedUp.ts";
import { PublishingMiddleware } from "./PublishingMiddleware.ts";

const command = new PickUp("order-1");
const event = new OrderPickedUp({ orderId: "order-1", customerName: "Ada" });
const answer: OrderResult = {
	kind: "order",
	order: {
		id: "order-1",
		customerName: "Ada",
		drinks: ["latte"],
		status: "picked-up",
	},
};

function createScenario() {
	const facts: CoffeeShopFact[] = [];
	const middleware = new PublishingMiddleware(new EventBus(), (fact) =>
		facts.push(fact),
	);
	const findPublished = () =>
		facts.flatMap((fact) =>
			fact.kind === "EventPublished" ? [fact.event] : [],
		);
	return { findPublished, middleware };
}

describe("PublishingMiddleware", () => {
	it("publishes the events the handler returned", async () => {
		const { findPublished, middleware } = createScenario();

		await middleware.handle(command, async () => ({
			...answer,
			events: [event],
		}));

		expect(findPublished()).toEqual([event]);
	});

	it("keeps the events out of the answer", async () => {
		const { middleware } = createScenario();

		const result = await middleware.handle(command, async () => ({
			...answer,
			events: [event],
		}));

		expect(result).toStrictEqual(answer);
	});

	it("publishes nothing when the command is refused", async () => {
		const { findPublished, middleware } = createScenario();

		await middleware.handle(command, async () => ({
			kind: "rejected",
			reason: "closed",
		}));

		expect(findPublished()).toEqual([]);
	});
});
