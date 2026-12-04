import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { commandBusVocabulary } from "./commandBusExplanations.tsx";

export const commandBusPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Command Bus</h2>
			<IntroText vocabulary={commandBusVocabulary}>
				A Command is an object that describes an intent to change state. A
				Command Bus receives commands from producers and routes them to the one
				handler that knows how to execute each kind.
			</IntroText>
			<IntroText vocabulary={commandBusVocabulary}>
				Producers stay decoupled from consumers: the client only knows how to
				build commands, the handlers only know how to execute them, and the bus
				owns the wiring in between.
			</IntroText>
			<p className={styles.hint}>
				Click a button on the diagram to step through a dispatch.
			</p>
			<TradeOffs
				vocabulary={commandBusVocabulary}
				gains={[
					"You can replace a handler without touching the client that sends the command.",
					"Every change enters through one place. Logging, security, or transactions can be added there once.",
					"The list of commands tells you everything the system can do, in the words of its users.",
					"A command is plain data, so it could later be put in a queue and handled in the background.",
				]}
				losses={[
					"Every new action needs a command and a handler, even when the handler has only one line.",
					"The client's code no longer shows which handler runs. You have to search for it.",
					"A missing handler is only discovered when the command is sent.",
				]}
				useWhen={[
					"There are many use cases that change data, and they need the same work around them.",
					"The same action is started from several places, such as a web page, a script, and a timer.",
				]}
				avoidWhen={[
					"There are few use cases. Calling the handler directly keeps commands and handlers separate, without the bus.",
					"You expect the bus to improve messy handlers. It only moves messages. It does not design your code.",
				]}
				sources={patternSources.commandBus}
			/>
		</div>
	</>
);
