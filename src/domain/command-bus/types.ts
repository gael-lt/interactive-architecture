import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Command } from "./Command.ts";

export type CommandBusFact =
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
	  }
	| {
			readonly kind: "CommandConfirmed";
			readonly command: Command;
	  }
	| {
			readonly kind: "ConfirmationReceived";
			readonly command: Command;
	  };

export type CommandBusFactObserver = DomainFactObserver<CommandBusFact>;
