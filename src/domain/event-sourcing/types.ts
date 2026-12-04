import type { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import type { Item } from "../repository/types.ts";
import type { ItemId } from "../shared/ItemId.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { ItemCreated } from "./ItemCreated.ts";

export type ItemEvent = ItemCreated | ColorHasChanged;

export type EventSourcingFact =
	| {
			readonly kind: "RequestSent";
			readonly clientId: string;
			readonly request: string;
	  }
	| { readonly kind: "RequestReceived"; readonly need: string }
	| { readonly kind: "ChangeDescribed"; readonly event: ItemEvent }
	| { readonly kind: "StoreAsked"; readonly request: string }
	| { readonly kind: "EventAppended"; readonly event: ItemEvent }
	| {
			readonly kind: "EventsRead";
			readonly id: ItemId;
			readonly events: readonly ItemEvent[];
	  }
	| {
			readonly kind: "EventsReplayed";
			readonly events: readonly ItemEvent[];
			readonly item: Item | undefined;
	  }
	| { readonly kind: "ResponseReturned"; readonly answer: string }
	| { readonly kind: "ChangeConfirmed"; readonly id: ItemId }
	| { readonly kind: "ItemReceived"; readonly item: Item | undefined };

export type EventSourcingFactObserver = DomainFactObserver<EventSourcingFact>;
