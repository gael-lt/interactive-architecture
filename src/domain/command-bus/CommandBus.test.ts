import { describe, expect, it } from "vitest";
import { ChangeColor } from "./ChangeColor.ts";
import { ChangeColorHandler } from "./ChangeColorHandler.ts";
import { ChangeShape } from "./ChangeShape.ts";
import { ChangeShapeHandler } from "./ChangeShapeHandler.ts";
import type { Command } from "./Command.ts";
import { CommandBus } from "./CommandBus.ts";
import { CommandBusClient } from "./CommandBusClient.ts";
import type { CommandHandler } from "./CommandHandler.ts";
import type { CommandBusFact } from "./types.ts";

class HandlerSpy implements CommandHandler {
	public readonly handlerId: string;
	public calls = 0;
	private readonly handler: CommandHandler;

	public constructor(handler: CommandHandler) {
		this.handler = handler;
		this.handlerId = handler.handlerId;
	}

	public shouldHandle(command: Command): command is Command {
		return this.handler.shouldHandle(command);
	}

	public async handle(command: Command): Promise<void> {
		this.calls += 1;
		await this.handler.handle(command);
	}
}

function createPattern(observe?: (fact: CommandBusFact) => void) {
	const changeShapeHandler = new HandlerSpy(new ChangeShapeHandler());
	const changeColorHandler = new HandlerSpy(new ChangeColorHandler());
	const bus = new CommandBus(observe);
	bus.register(changeShapeHandler);
	bus.register(changeColorHandler);
	const client = new CommandBusClient(bus, observe);
	return { client, changeShapeHandler, changeColorHandler };
}

describe("CommandBus", () => {
	it("routes ChangeShape only to its matching handler", async () => {
		const { client, changeShapeHandler, changeColorHandler } = createPattern();

		await client.dispatch(new ChangeShape("item-1", "circle"));

		expect(changeShapeHandler.calls).toBe(1);
		expect(changeColorHandler.calls).toBe(0);
	});

	it("routes ChangeColor only to its matching handler", async () => {
		const { client, changeShapeHandler, changeColorHandler } = createPattern();

		await client.dispatch(new ChangeColor("item-1", "teal"));

		expect(changeShapeHandler.calls).toBe(0);
		expect(changeColorHandler.calls).toBe(1);
	});

	it("emits facts at the observable dispatch boundaries", async () => {
		const facts: CommandBusFact[] = [];
		const { client } = createPattern((fact) => facts.push(fact));

		await client.dispatch(new ChangeShape("item-1", "circle"));

		expect(facts.map((fact) => fact.kind)).toEqual([
			"CommandDispatched",
			"CommandReceived",
			"HandlerSelected",
			"CommandRouted",
			"CommandHandled",
			"CommandConfirmed",
			"ConfirmationReceived",
		]);
	});

	it("rejects a command without a handler", async () => {
		const bus = new CommandBus();
		const client = new CommandBusClient(bus);

		await expect(
			client.dispatch(new ChangeShape("item-1", "circle")),
		).rejects.toThrow("No handler found for command ChangeShape");
	});

	it("rejects multiple matching handlers before executing either", async () => {
		const first = new HandlerSpy(new ChangeShapeHandler());
		const second = new HandlerSpy(new ChangeShapeHandler());
		const bus = new CommandBus();
		bus.register(first);
		bus.register(second);

		await expect(
			bus.dispatch(new ChangeShape("item-1", "circle")),
		).rejects.toThrow("Multiple handlers found for command ChangeShape");
		expect(first.calls).toBe(0);
		expect(second.calls).toBe(0);
	});
});
