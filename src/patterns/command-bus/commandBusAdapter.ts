import type { CommandBusFact } from "../../domain/command-bus/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type CommandBusEvent, commandBusComponentIds } from "./types.ts";

export const COMMAND_BUS_STEP_DURATION = 500;

export function adaptCommandBusFacts(
	facts: readonly CommandBusFact[],
	context: RecordingContext,
): readonly CommandBusEvent[] {
	let previousEventId: string | undefined;

	return facts.map((fact, index) => {
		const sequence = context.firstSequence + index;
		const id = `${context.actionId}.${sequence}.${fact.kind}`;
		const event: CommandBusEvent = {
			id,
			sequence,
			time: context.startTime + index * COMMAND_BUS_STEP_DURATION,
			duration: COMMAND_BUS_STEP_DURATION,
			kind: fact.kind,
			subjectIds: getCommandBusSubjectIds(fact),
			payload: fact,
			causedBy: previousEventId,
			explanationId: `command-bus.${fact.kind}`,
		};
		previousEventId = id;
		return event;
	});
}

export function getCommandBusSubjectIds(
	fact: CommandBusFact<unknown>,
): readonly string[] {
	switch (fact.kind) {
		case "CommandDispatched":
			return [commandBusComponentIds.client, commandBusComponentIds.bus];
		case "CommandReceived":
		case "HandlerSelected":
			return [commandBusComponentIds.bus];
		case "CommandRouted":
			return [commandBusComponentIds.bus, fact.handlerId];
		case "CommandHandled":
			return [fact.handlerId, commandBusComponentIds.bus];
		case "CommandConfirmed":
			return [commandBusComponentIds.bus, commandBusComponentIds.client];
		case "ConfirmationReceived":
			return [commandBusComponentIds.client];
	}
}
