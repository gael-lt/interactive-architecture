import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { queryBusVocabulary } from "./queryBusExplanations.tsx";

export const queryBusPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Query Bus</h2>
			<IntroText vocabulary={queryBusVocabulary}>
				A Query is an object that describes a read request. A Query Bus receives
				queries from producers and routes them to the one handler that knows how
				to answer each kind.
			</IntroText>
			<PatternImprovement
				vocabulary={queryBusVocabulary}
				improvement={patternImprovements.queryBus}
			/>
			<IntroText vocabulary={queryBusVocabulary}>
				In this example, the bus has two handlers registered: one for colors and
				one for shapes. Each query is routed to its matching handler, which
				returns the requested data back through the bus.
			</IntroText>
			<IntroText vocabulary={queryBusVocabulary}>
				Unlike commands and events, queries <strong>return data</strong>. The
				bus forwards the result back to the client.
			</IntroText>
			<p className={styles.hint}>
				Click a button on the diagram to step through a query dispatch.
			</p>
			<TradeOffs
				vocabulary={queryBusVocabulary}
				gains={[
					"You can change where an answer comes from without touching the client that asks. It could come from a table, a cache, or another system.",
					"All questions have the same shape, so logging, caching, or permissions can be added to all of them at once.",
					"Each question has its own small handler, and not one more method in a large class.",
				]}
				losses={[
					"Every new question needs a query and a handler, even for a simple read.",
					"The client's code no longer shows where the data comes from, which makes a slow read harder to track down.",
				]}
				useWhen={[
					"There are many different reads, and they need the same work around them.",
					"Reads are complex enough to deserve their own code.",
				]}
				avoidWhen={[
					"Reads are few and simple. A function that returns the data is easier to write and to follow.",
					"You only want it to match the command bus. Reads change nothing, so they need less protection than writes.",
				]}
				sources={patternSources.queryBus}
			/>
		</div>
	</>
);
