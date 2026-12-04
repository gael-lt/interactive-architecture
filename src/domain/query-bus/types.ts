import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Query } from "./Query.ts";

export type QueryBusFact<Result = unknown> =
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
			readonly result: Result;
	  }
	| {
			readonly kind: "QueryResultReturned";
			readonly query: Query;
			readonly result: Result;
	  }
	| {
			readonly kind: "QueryResultReceived";
			readonly query: Query;
			readonly result: Result;
	  };

export type QueryBusFactObserver<Result = unknown> = DomainFactObserver<
	QueryBusFact<Result>
>;
export type RandomSource = () => number;

export type QueryMiddlewareFact =
	| {
			readonly kind: "QueryPipelineStarted";
			readonly firstMiddlewareId: string;
	  }
	| {
			readonly kind: "QueryMiddlewareCalled";
			readonly query: Query;
			readonly middlewareId: string;
	  }
	| {
			readonly kind: "QueryMiddlewareContinued";
			readonly middlewareId: string;
			readonly work: string;
			readonly logEntry?: string;
	  }
	| {
			readonly kind: "QueryMiddlewareResumed";
			readonly middlewareId: string;
	  }
	| {
			readonly kind: "QueryMiddlewareReturned";
			readonly middlewareId: string;
			readonly work: string;
			readonly logEntry?: string;
	  };

export type QueryMiddlewareFactObserver =
	DomainFactObserver<QueryMiddlewareFact>;
