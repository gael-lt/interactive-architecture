import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { busMiddlewareVocabulary } from "./busMiddlewareExplanations.tsx";

export const busMiddlewarePatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About Bus Middleware</h2>
		<IntroText vocabulary={busMiddlewareVocabulary}>
			Some work is the same for every command, such as logging. A middleware
			does that work once, around every handler.
		</IntroText>
		<IntroText vocabulary={busMiddlewareVocabulary}>
			The bus sends each command through its middleware before it looks for the
			handler. A middleware can act before the handler and after it.
		</IntroText>
		<IntroText vocabulary={busMiddlewareVocabulary}>
			<strong>Benefit:</strong> a new command is logged without any extra code
			in its handler.
		</IntroText>
		<IntroText vocabulary={busMiddlewareVocabulary}>
			<strong>Cost:</strong> a handler's code no longer shows everything that
			happens to a command.
		</IntroText>
		<p className={styles.hint}>
			Click a button on the diagram. See when the command is logged.
		</p>
	</div>
);
