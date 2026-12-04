import type { CommandBusFact } from "../../domain/command-bus/types.ts";
import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
	getComponentName,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";
import { type CommandBusEvent, commandBusComponentIds } from "./types.ts";

export const commandBusCatalog: ComponentCatalog = {
	[commandBusComponentIds.client]: {
		name: "CommandBusClient",
		className: patternsStyles.client,
	},
	[commandBusComponentIds.bus]: {
		name: "CommandBus",
		className: patternsStyles.commandBus,
	},
	[commandBusComponentIds.changeShapeHandler]: {
		name: "ChangeShapeHandler",
		className: patternsStyles.commandHandler,
	},
	[commandBusComponentIds.changeColorHandler]: {
		name: "ChangeColorHandler",
		className: patternsStyles.commandHandler,
	},
};

export const commandBusVocabulary = createVocabulary(commandBusCatalog, {
	client: patternsStyles.client,
	producers: patternsStyles.client,
	command: patternsStyles.command,
	commands: patternsStyles.command,
	"command bus": patternsStyles.commandBus,
	bus: patternsStyles.commandBus,
	handler: patternsStyles.commandHandler,
	handlers: patternsStyles.commandHandler,
	consumers: patternsStyles.commandHandler,
});

export function getCommandBusExplanation(
	event: CommandBusEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		commandBusCatalog,
		commandBusVocabulary,
		speakerId,
		describeCommandBusStep(event.payload, listenerId),
	);
}

export function describeCommandBusStep(
	fact: CommandBusFact<unknown>,
	listenerId: string,
): StepText {
	const listener = renderComponentName(commandBusCatalog, listenerId);
	const listenerName = getComponentName(commandBusCatalog, listenerId);
	const command = (
		<span className={patternsStyles.command}>{fact.command.type}</span>
	);

	switch (fact.kind) {
		case "CommandDispatched":
			return {
				tooltip: (
					<>
						I send a {command} command to {listener}.
					</>
				),
				context:
					"The client describes what it wants as a command object. It never knows which handler will run.",
				summary: `sent ${fact.command.type} to ${listenerName}.`,
			};
		case "CommandReceived":
			return {
				tooltip: (
					<>I receive the {command} command. I need to find its handler.</>
				),
				context:
					"The bus is the single entry point for commands, so shared work such as logging could be added here once. It does not run any business logic itself.",
				summary: `received ${fact.command.type}.`,
			};
		case "HandlerSelected":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> only{" "}
						{renderComponentName(commandBusCatalog, fact.handlerId)} handles{" "}
						{command}, so I choose it.
					</>
				),
				context:
					"A command must match exactly one handler. With none or several, the bus refuses the command.",
				summary: `selected ${getComponentName(commandBusCatalog, fact.handlerId)}.`,
			};
		case "CommandRouted":
			return {
				tooltip: (
					<>
						I send the {command} command to {listener}.
					</>
				),
				context:
					"This indirection is the point of the pattern: the client and the handler can change without affecting each other. The price is that the client's code no longer shows what runs.",
				summary: `sent ${fact.command.type} to ${listenerName}.`,
			};
		case "CommandHandled":
			return {
				tooltip: (
					<>
						I execute the {command} command and confirm to {listener}.
					</>
				),
				context: "The handler is where the change actually happens.",
				summary: `handled ${fact.command.type}.`,
			};
		case "CommandConfirmed":
			return {
				tooltip: <>The command is handled. I confirm to {listener}.</>,
				context:
					"The confirmation follows the same path back. The client still does not know which handler ran.",
				summary: `confirmed to ${listenerName}.`,
			};
		case "ConfirmationReceived":
			return {
				tooltip: <>I receive the confirmation: {command} is done.</>,
				context: "The client only knows that its command was handled.",
				summary: `received the confirmation of ${fact.command.type}.`,
			};
	}
}
