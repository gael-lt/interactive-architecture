import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Event } from "./Event.ts";

export type EventBusFact =
	| {
			readonly kind: "EventPublished";
			readonly event: Event;
	  }
	| {
			readonly kind: "EventReceived";
			readonly event: Event;
	  }
	| {
			readonly kind: "SubscribersSelected";
			readonly event: Event;
			readonly subscriberIds: readonly string[];
	  }
	| {
			readonly kind: "EventBroadcast";
			readonly event: Event;
			readonly subscriberIds: readonly string[];
	  }
	| {
			readonly kind: "SubscriberDelivered";
			readonly event: Event;
			readonly subscriberId: string;
	  }
	| {
			readonly kind: "PublicationReturned";
			readonly event: Event;
	  }
	| {
			readonly kind: "PublicationCompleted";
			readonly event: Event;
	  };

export type EventBusFactObserver = DomainFactObserver<EventBusFact>;
