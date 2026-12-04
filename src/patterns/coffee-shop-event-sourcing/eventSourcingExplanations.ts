import { describeRecording } from "../coffee-shop-event-bus/eventBusExplanations.ts";
import { selectProjectionContexts } from "../coffee-shop-projection/projectionExplanations.ts";
import {
	explainCoffeeShopStep,
	type StageContexts,
} from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import {
	type CoffeeShopEvent,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type { PatternExplanation } from "../explanationTypes.ts";

const stageContexts: StageContexts = {
	RepositoryCalled:
		"Only the repository has changed. The handler still gets an order and saves an order.",
	OrderMapped:
		"Replaying fewer events would give the order as it was at that moment.",
	RepositoryAnswered:
		"The handler never sees the stored events. It did not notice that the storage changed.",
	OrderDecided:
		"The Order already recorded its events. Now they are also what is stored.",
	TransactionCommitted:
		"The new events are now permanent, and the read models will follow. Even after a crash, they could catch up from the stored events.",
	TransactionRolledBack:
		"The events are exactly as they were when the transaction started.",
	ReadModelRead:
		"Without a read model, every read would have to replay events.",
};

const projectionContexts: StageContexts = {
	ReactionStarted:
		"The projection did not change. It receives the same events as before.",
	DecisionMade:
		"The event is already stored, but this read model does not include it yet. This is still eventual consistency.",
	SubscriberDelivered:
		"The read model now includes the event. It could be deleted and built again from the stored events.",
};

const queryHandlerContexts: StageContexts = {
	RequestReceived:
		"The query side did not change. It still reads only from the read models.",
	DecisionMade:
		"This answer can be slightly old. Commands do not use it: they replay the events.",
};

const speakerContexts: Readonly<Record<string, StageContexts | undefined>> = {
	[coffeeShopComponentIds.pickupScreenProjection]: projectionContexts,
	[coffeeShopComponentIds.orderStatusProjection]: projectionContexts,
	[coffeeShopComponentIds.getOrderHandler]: queryHandlerContexts,
	[coffeeShopComponentIds.getPickupScreenHandler]: queryHandlerContexts,
};

export function getEventSourcingCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	const [speakerId] = event.subjectIds;
	return explainCoffeeShopStep(
		event,
		{
			...selectProjectionContexts(speakerId),
			...stageContexts,
			...speakerContexts[speakerId],
		},
		describeRecording(event),
	);
}
