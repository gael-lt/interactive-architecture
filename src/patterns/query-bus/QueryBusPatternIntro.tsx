import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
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
			<IntroText vocabulary={queryBusVocabulary}>
				In this example, the bus has two handlers registered: one for colors and
				one for shapes. Each query is routed to its matching handler, which
				returns the requested data back through the bus.
			</IntroText>
			<IntroText vocabulary={queryBusVocabulary}>
				Unlike commands and events, queries <strong>return data</strong>. The
				bus forwards the result back to the client, so producers stay decoupled
				from consumers while still receiving the information they need.
			</IntroText>
			<IntroText vocabulary={queryBusVocabulary}>
				<strong>Benefit:</strong> you can change where an answer comes from
				without touching the client that asks.
			</IntroText>
			<IntroText vocabulary={queryBusVocabulary}>
				<strong>Cost:</strong> every new question needs a query and a handler,
				even for a simple read.
			</IntroText>
			<p className={styles.hint}>
				Click a button on the diagram to step through a query dispatch.
			</p>
		</div>
	</>
);
