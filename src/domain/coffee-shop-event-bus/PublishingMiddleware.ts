import type { CommandMiddleware } from "../bus-middleware/CommandMiddleware.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import type { Event } from "../event-bus/Event.ts";
import type { EventBus } from "../event-bus/EventBus.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";

export class PublishingMiddleware
	extends ObservedComponent<CoffeeShopFact>
	implements CommandMiddleware<ScriptResult>
{
	private readonly eventBus: EventBus;

	public constructor(
		eventBus: EventBus,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PublishingMiddleware", observe);
		this.eventBus = eventBus;
	}

	public async handle(
		_command: Command,
		next: () => Promise<ScriptResult>,
	): Promise<ScriptResult> {
		this.emit({
			kind: "RequestReceived",
			need: "I need the transaction to finish before I have an event to publish",
		});
		this.emit({
			kind: "MiddlewareContinued",
			middlewareId: this.id,
			work: "I have nothing to publish yet",
		});

		const { events, answer } = separateEvents(await next());
		await this.publishAll(events);
		this.emit({
			kind: "MiddlewareReturned",
			middlewareId: this.id,
			work: "My work is done",
		});
		return answer;
	}

	private async publishAll(events: readonly Event[]): Promise<void> {
		if (events.length === 0) {
			return this.decide(
				"no event was recorded, so there is nothing to publish",
			);
		}
		const eventTypes = events.map((event) => event.type).join(", ");
		this.decide(`the changes are committed, so I can publish ${eventTypes}`);
		for (const event of events) {
			await this.publish(event);
		}
	}

	private async publish(event: Event): Promise<void> {
		this.emit({ kind: "EventPublished", event });
		await this.eventBus.dispatch(event);
		this.emit({ kind: "PublicationCompleted", event });
	}

	private decide(decision: string): void {
		this.emit({ kind: "DecisionMade", accepted: true, decision });
	}
}

function separateEvents(result: ScriptResult): {
	readonly events: readonly Event[];
	readonly answer: ScriptResult;
} {
	if (result.kind !== "order") {
		return { events: [], answer: result };
	}
	const { events = [], ...answer } = result;
	return { events, answer };
}
