import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import { type CommandBusEvent, commandBusComponentIds } from "./types.ts";

const handlerNames: Readonly<Record<string, string>> = {
	[commandBusComponentIds.changeShapeHandler]: "ChangeShapeHandler",
	[commandBusComponentIds.changeColorHandler]: "ChangeColorHandler",
};

export function getCommandBusExplanation(
	event: CommandBusEvent,
): PatternExplanation {
	const fact = event.payload;

	switch (fact.kind) {
		case "CommandDispatched":
			return {
				anchorId: commandBusComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.client}>client</span> dispatches
						a{" "}
						<span className={patternsStyles.command}>{fact.command.type}</span>{" "}
						command.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.client}>client</span> builds a{" "}
							<span className={patternsStyles.command}>
								{fact.command.type}
							</span>{" "}
							command carrying the target item id and the data to allow state
							mutation, then hands it to the{" "}
							<span className={patternsStyles.commandBus}>Command Bus</span>.
						</p>
						<p>
							The <span className={patternsStyles.client}>client</span> never
							knows which{" "}
							<span className={patternsStyles.commandHandler}>handler</span>{" "}
							will run. It only knows how to describe the intent as a{" "}
							<span className={patternsStyles.command}>command</span> object.
						</p>
					</>
				),
				summary: `Client dispatched ${fact.command.type}.`,
			};
		case "CommandRouted":
			return {
				anchorId: commandBusComponentIds.bus,
				tooltip: (
					<>
						The <span className={patternsStyles.commandBus}>Command Bus</span>{" "}
						routes the{" "}
						<span className={patternsStyles.command}>{fact.command.type}</span>{" "}
						command to the corresponding{" "}
						<span className={patternsStyles.commandHandler}>
							Command Handler
						</span>
						.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.commandBus}>bus</span> routes
							the{" "}
							<span className={patternsStyles.command}>
								{fact.command.type}
							</span>{" "}
							command to{" "}
							<span className={patternsStyles.commandHandler}>
								{handlerNames[fact.handlerId]}
							</span>
							. Each <span className={patternsStyles.command}>command</span> can
							only be matched to a single{" "}
							<span className={patternsStyles.commandHandler}>handler</span>.
						</p>
						<p>
							This indirection is the whole point of the pattern: producers and
							consumers remain fully decoupled, so either side can evolve
							independently without affecting the other.
						</p>
					</>
				),
				summary: `Command Bus selected ${handlerNames[fact.handlerId]} for ${fact.command.type}.`,
			};
		case "CommandHandled":
			return {
				anchorId: fact.handlerId,
				tooltip: (
					<>
						The{" "}
						<span className={patternsStyles.commandHandler}>
							Command Handler
						</span>{" "}
						handles the{" "}
						<span className={patternsStyles.command}>{fact.command.type}</span>{" "}
						command.
					</>
				),
				detailed: (
					<>
						<p>
							The{" "}
							<span className={patternsStyles.commandHandler}>
								{handlerNames[fact.handlerId]}
							</span>{" "}
							executes the{" "}
							<span className={patternsStyles.command}>
								{fact.command.type}
							</span>{" "}
							command — the place where the side effect actually happens.
						</p>
						<p>
							It may either complete silently or return a value, depending on
							the chosen implementation.
						</p>
					</>
				),
				summary: `${handlerNames[fact.handlerId]} handled ${fact.command.type}.`,
			};
	}
}
