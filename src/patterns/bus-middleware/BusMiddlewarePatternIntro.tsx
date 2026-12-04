import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { busMiddlewareVocabulary } from "./busMiddlewareExplanations.tsx";

export const busMiddlewarePatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About Bus Middleware</h2>
		<IntroText vocabulary={busMiddlewareVocabulary}>
			A middleware is a step that every command goes through on the way to its
			handler. It can act before the handler and after it.
		</IntroText>
		<PatternImprovement
			vocabulary={busMiddlewareVocabulary}
			improvement={patternImprovements.busMiddleware}
		/>
		<IntroText vocabulary={busMiddlewareVocabulary}>
			Here a middleware logs each command. The handlers do not know about it.
		</IntroText>
		<p className={styles.hint}>
			Click a button on the diagram. See when the command is logged.
		</p>
		<TradeOffs
			vocabulary={busMiddlewareVocabulary}
			gains={[
				"Shared work is written once. A new command is logged without any extra code in its handler.",
				"Nobody can forget it, because every command goes through the middleware.",
				"Handlers stay short. They contain the use case and nothing else.",
			]}
			losses={[
				"A handler's code no longer shows everything that happens to a command.",
				"The order matters. For example, a middleware that tries again after a failure must be outside the one that opens the transaction, so that each try gets a new one.",
				"Every command pays for every middleware, including commands that do not need it.",
			]}
			useWhen={[
				"The work is the same for every command and knows nothing about the business: logging, permissions, transactions, measuring time.",
			]}
			avoidWhen={[
				"Only one or two handlers need the work. Put it in those handlers, where people can see it.",
				"The work is a business rule. It belongs in the domain, where people will look for it.",
			]}
			sources={patternSources.busMiddleware}
		/>
	</div>
);
