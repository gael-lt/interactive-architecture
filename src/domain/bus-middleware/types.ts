import type { Command } from "../command-bus/Command.ts";
import type { CommandBusFact } from "../command-bus/types.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";

export type MiddlewareFact<Result = unknown> =
	| {
			readonly kind: "PipelineStarted";
			readonly firstMiddlewareId: string;
	  }
	| {
			readonly kind: "MiddlewareCalled";
			readonly command: Command;
			readonly middlewareId: string;
	  }
	| {
			readonly kind: "MiddlewareContinued";
			readonly middlewareId: string;
			readonly work: string;
			readonly logEntry?: string;
	  }
	| {
			readonly kind: "MiddlewareResumed";
			readonly middlewareId: string;
			readonly result: Result;
	  }
	| {
			readonly kind: "MiddlewareReturned";
			readonly middlewareId: string;
			readonly work: string;
			readonly logEntry?: string;
	  };

export type MiddlewareFactObserver<Result = unknown> = DomainFactObserver<
	MiddlewareFact<Result>
>;

export type BusMiddlewareFact = CommandBusFact | MiddlewareFact;

export type BusMiddlewareFactObserver = DomainFactObserver<BusMiddlewareFact>;
