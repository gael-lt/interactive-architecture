import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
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
			<IntroText vocabulary={commandBusVocabulary}>
				<strong>Benefit:</strong> you can replace a handler without touching the
				client that sends the command.
			</IntroText>
			<IntroText vocabulary={commandBusVocabulary}>
				<strong>Cost:</strong> every new action needs a command and a handler,
				and the client's code no longer shows which handler runs.
			</IntroText>
			<p className={styles.hint}>
				Click a button on the diagram to step through a dispatch.
			</p>
		</div>
	</>
);
