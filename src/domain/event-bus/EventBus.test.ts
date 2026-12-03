import { describe, expect, it } from "vitest";
import { ColorHasChanged } from "./ColorHasChanged.ts";
import type { Event } from "./Event.ts";
import { EventBus } from "./EventBus.ts";
import { EventBusClient } from "./EventBusClient.ts";
import type { EventHandler } from "./EventHandler.ts";
import { ShapeHasChanged } from "./ShapeHasChanged.ts";
import type { EventBusFact } from "./types.ts";
import { WhenColorHasChangedDoSomething } from "./WhenColorHasChangedDoSomething.ts";
import { WhenShapeHasChangedDoSomething } from "./WhenShapeHasChangedDoSomething.ts";
import { WhenShapeHasChangedDoSomethingElse } from "./WhenShapeHasChangedDoSomethingElse.ts";

class RecordingSubscriber implements EventHandler {
	public readonly subscriberId: string;
	private readonly calls: string[];
	private readonly eventType: string;
	private readonly onHandle: () => Promise<void>;

	public constructor(
		subscriberId: string,
		calls: string[],
		eventType: string,
		onHandle: () => Promise<void> = () => Promise.resolve(),
	) {
		this.subscriberId = subscriberId;
		this.calls = calls;
		this.eventType = eventType;
		this.onHandle = onHandle;
	}

	public shouldHandle(event: Event): event is Event {
		return event.type === this.eventType;
	}

	public async handle(event: Event): Promise<void> {
		this.calls.push(`${this.subscriberId}:${event.type}`);
		await this.onHandle();
	}
}

function createScenario(facts: EventBusFact[]) {
	const bus = new EventBus((fact) => facts.push(fact));
	const shapeSubscriber = new WhenShapeHasChangedDoSomething();
	const secondShapeSubscriber = new WhenShapeHasChangedDoSomethingElse();
	const colorSubscriber = new WhenColorHasChangedDoSomething();
	bus.register(shapeSubscriber);
	bus.register(secondShapeSubscriber);
	bus.register(colorSubscriber);
	const client = new EventBusClient(bus, (fact) => facts.push(fact));
	return { bus, client };
}

describe("EventBus", () => {
	it("delivers a shape event to matching subscribers in registration order", async () => {
		const facts: EventBusFact[] = [];
		const { client } = createScenario(facts);

		await client.publish(new ShapeHasChanged("item-1", "circle"));

		expect(facts.map((fact) => fact.kind)).toEqual([
			"EventPublished",
			"EventReceived",
			"SubscribersSelected",
			"EventBroadcast",
			"SubscriberDelivered",
			"SubscriberDelivered",
			"PublicationReturned",
			"PublicationCompleted",
		]);
		expect(facts[2]).toMatchObject({
			subscriberIds: [
				"when-shape-has-changed-do-something",
				"when-shape-has-changed-do-something-else",
			],
		});
		expect(
			facts
				.filter((fact) => fact.kind === "SubscriberDelivered")
				.map((fact) => fact.subscriberId),
		).toEqual([
			"when-shape-has-changed-do-something",
			"when-shape-has-changed-do-something-else",
		]);
	});

	it("delivers a color event only to its matching subscriber", async () => {
		const facts: EventBusFact[] = [];
		const { client } = createScenario(facts);

		await client.publish(new ColorHasChanged("item-1", "teal"));

		expect(facts).toHaveLength(7);
		expect(facts[4]).toMatchObject({
			kind: "SubscriberDelivered",
			subscriberId: "when-color-has-changed-do-something",
		});
	});

	it("succeeds when no subscriber matches", async () => {
		const facts: EventBusFact[] = [];
		const bus = new EventBus((fact) => facts.push(fact));

		await bus.dispatch(new ShapeHasChanged("item-1", "circle"));

		expect(facts.map((fact) => fact.kind)).toEqual([
			"EventReceived",
			"SubscribersSelected",
			"EventBroadcast",
			"PublicationReturned",
		]);
		expect(facts[1]).toMatchObject({ subscriberIds: [] });
	});

	it("snapshots matching subscriptions before delivery starts", async () => {
		const calls: string[] = [];
		const bus = new EventBus();
		const lateSubscriber = new RecordingSubscriber(
			"late",
			calls,
			"ShapeHasChanged",
		);
		const registeringSubscriber = new RecordingSubscriber(
			"registering",
			calls,
			"ShapeHasChanged",
			() => {
				bus.register(lateSubscriber);
				return Promise.resolve();
			},
		);
		bus.register(registeringSubscriber);

		await bus.dispatch(new ShapeHasChanged("item-1", "circle"));

		expect(calls).toEqual(["registering:ShapeHasChanged"]);
	});

	it("stops delivery when a subscriber fails", async () => {
		const calls: string[] = [];
		const bus = new EventBus();
		bus.register(
			new RecordingSubscriber("failing", calls, "ShapeHasChanged", () =>
				Promise.reject(new Error("subscriber failed")),
			),
		);
		bus.register(new RecordingSubscriber("later", calls, "ShapeHasChanged"));

		await expect(
			bus.dispatch(new ShapeHasChanged("item-1", "circle")),
		).rejects.toThrow("subscriber failed");
		expect(calls).toEqual(["failing:ShapeHasChanged"]);
	});
});
