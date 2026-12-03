import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { eventBusVocabulary } from "./eventBusExplanations.tsx";

export const eventPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Event Bus</h2>
			<IntroText vocabulary={eventBusVocabulary}>
				An Event is an object that describes something that has already
				happened. An Event Bus receives events from publishers and broadcasts
				them to every subscriber that has registered interest in that event
				type.
			</IntroText>
			<IntroText vocabulary={eventBusVocabulary}>
				Producers stay decoupled from consumers: the publisher only knows how to
				emit events, the subscribers only know how to react to them, and the bus
				owns the wiring in between.
			</IntroText>
			<IntroText vocabulary={eventBusVocabulary}>
				<strong>Benefit:</strong> you can add a new reaction to an event without
				touching the publisher.
			</IntroText>
			<IntroText vocabulary={eventBusVocabulary}>
				<strong>Cost:</strong> the publisher's code no longer shows what happens
				next. You have to look up who subscribed.
			</IntroText>
			<p className={styles.hint}>
				Click a button on the diagram to step through a broadcast.
			</p>
		</div>
	</>
);
