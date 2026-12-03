import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Query } from "./Query.ts";

export type QueryBusFact =
	| {
			readonly kind: "QueryDispatched";
			readonly query: Query;
	  }
	| {
			readonly kind: "QueryReceived";
			readonly query: Query;
	  }
	| {
			readonly kind: "HandlerSelected";
			readonly query: Query;
			readonly handlerId: string;
	  }
	| {
			readonly kind: "QueryRouted";
			readonly query: Query;
			readonly handlerId: string;
	  }
	| {
			readonly kind: "QueryAnswered";
			readonly query: Query;
			readonly handlerId: string;
			readonly result: unknown;
	  }
	| {
			readonly kind: "QueryResultReturned";
			readonly query: Query;
			readonly result: unknown;
	  }
	| {
			readonly kind: "QueryResultReceived";
			readonly query: Query;
			readonly result: unknown;
	  };

export type QueryBusFactObserver = DomainFactObserver<QueryBusFact>;
export type RandomSource = () => number;
