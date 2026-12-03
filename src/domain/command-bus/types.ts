import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Command } from "./Command.ts";

export type CommandBusFact<Result = void> =
	| {
			readonly kind: "CommandDispatched";
			readonly command: Command;
	  }
	| {
			readonly kind: "CommandReceived";
			readonly command: Command;
	  }
	| {
			readonly kind: "HandlerSelected";
			readonly command: Command;
			readonly handlerId: string;
	  }
	| {
			readonly kind: "CommandRouted";
			readonly command: Command;
			readonly handlerId: string;
	  }
	| {
			readonly kind: "CommandHandled";
			readonly command: Command;
			readonly handlerId: string;
			readonly result: Result;
	  }
	| {
			readonly kind: "CommandConfirmed";
			readonly command: Command;
			readonly result: Result;
	  }
	| {
			readonly kind: "ConfirmationReceived";
			readonly command: Command;
			readonly result: Result;
	  };

export type CommandBusFactObserver<Result = void> = DomainFactObserver<
	CommandBusFact<Result>
>;
