import type { MiddlewareFact } from "../bus-middleware/types.ts";
import type { CommandBusFact } from "../command-bus/types.ts";
import type { QueryBusFact, QueryMiddlewareFact } from "../query-bus/types.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { CustomerName, OrderId, OrderRow, OrderStatus } from "./Order.ts";

export type ScriptResult =
	| { readonly kind: "order"; readonly order: OrderRow }
	| {
			readonly kind: "pickup-screen";
			readonly customerNames: readonly CustomerName[];
	  }
	| { readonly kind: "rejected"; readonly reason: string };

export type CoffeeShopFact =
	| CommandBusFact<ScriptResult>
	| QueryBusFact<ScriptResult>
	| MiddlewareFact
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
			readonly kind: "OrdersFound";
			readonly status: OrderStatus;
			readonly orderCount: number;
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
	  }
	| { readonly kind: "OrderSaved"; readonly order: OrderRow }
	| { readonly kind: "TransactionStarted" }
	| { readonly kind: "TransactionCommitted" }
	| {
			readonly kind: "TransactionRolledBack";
			readonly orders: readonly OrderRow[];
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
