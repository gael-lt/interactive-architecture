import type { MiddlewareFact } from "../bus-middleware/types.ts";
import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import type { ReadModelRow } from "../coffee-shop-projection/ReadModelRow.ts";
import type { CommandBusFact } from "../command-bus/types.ts";
import type { Event } from "../event-bus/Event.ts";
import type { EventBusFact } from "../event-bus/types.ts";
import type { QueryBusFact, QueryMiddlewareFact } from "../query-bus/types.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { CustomerName, OrderId, OrderRow, OrderStatus } from "./Order.ts";

export interface OrderResult {
	readonly kind: "order";
	readonly order: OrderRow;
	readonly events?: readonly Event[];
}

export type ScriptResult =
	| OrderResult
	| {
			readonly kind: "pickup-screen";
			readonly customerNames: readonly CustomerName[];
	  }
	| {
			readonly kind: "order-status";
			readonly orderId: OrderId;
			readonly status: OrderStatus;
	  }
	| { readonly kind: "rejected"; readonly reason: string };

export type CoffeeShopFact =
	| CommandBusFact<ScriptResult>
	| QueryBusFact<ScriptResult>
	| EventBusFact
	| MiddlewareFact<ScriptResult>
	| QueryMiddlewareFact
	| {
			readonly kind: "RequestSent";
			readonly clientId: string;
			readonly controllerId: string;
			readonly purpose: string;
	  }
	| { readonly kind: "RequestReceived"; readonly need: string }
	| {
			readonly kind: "CollaboratorAsked";
			readonly collaboratorId: string;
			readonly request: string;
	  }
	| {
			readonly kind: "OrderRead";
			readonly id: OrderId;
			readonly order: OrderRow | undefined;
	  }
	| {
			readonly kind: "CustomersFound";
			readonly status: OrderStatus;
			readonly customerNames: readonly CustomerName[];
	  }
	| {
			readonly kind: "DecisionMade";
			readonly accepted: boolean;
			readonly decision: string;
	  }
	| { readonly kind: "RepositoryCalled"; readonly need: string }
	| { readonly kind: "RowRequested"; readonly request: string }
	| { readonly kind: "RepositoryAnswered"; readonly answer: string }
	| {
			readonly kind: "OrderMapped";
			readonly mapperId: string;
			readonly mapping: string;
	  }
	| {
			readonly kind: "OrderDecided";
			readonly accepted: boolean;
			readonly decision: string;
			readonly events?: readonly Event[];
	  }
	| { readonly kind: "OrderSaved"; readonly order: OrderRow }
	| {
			readonly kind: "ReactionStarted";
			readonly event: Event;
			readonly subscriberId: string;
	  }
	| {
			readonly kind: "ReadModelChanged";
			readonly tableName: string;
			readonly change: string;
			readonly rows: readonly ReadModelRow[];
	  }
	| {
			readonly kind: "ReadModelRead";
			readonly tableName: string;
			readonly answer: string;
	  }
	| {
			readonly kind: "EventsRead";
			readonly orderId: OrderId;
			readonly events: readonly OrderEvent[];
	  }
	| {
			readonly kind: "EventsAppended";
			readonly events: readonly OrderEvent[];
	  }
	| { readonly kind: "TransactionStarted" }
	| { readonly kind: "TransactionCommitted" }
	| {
			readonly kind: "TransactionRolledBack";
			readonly orders?: readonly OrderRow[];
			readonly events?: readonly OrderEvent[];
	  }
	| {
			readonly kind: "CustomerNotified";
			readonly customerName: CustomerName;
			readonly orderId: OrderId;
	  }
	| { readonly kind: "ResponseReturned"; readonly result: ScriptResult }
	| {
			readonly kind: "ResponseReceived";
			readonly clientId: string;
			readonly result: ScriptResult;
	  };

export type CoffeeShopFactObserver = DomainFactObserver<CoffeeShopFact>;
