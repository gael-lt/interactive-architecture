import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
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
			<p className={styles.hint}>
				Click a button on the diagram to step through a broadcast.
			</p>
			<TradeOffs
				vocabulary={eventBusVocabulary}
				gains={[
					"You can add a new reaction to an event without touching the publisher.",
					"Each subscriber does one thing. You can test it, change it, or remove it on its own.",
					"Events match how people describe their work: “when this happens, do that”.",
				]}
				losses={[
					"The publisher's code no longer shows what happens next. You have to look up who subscribed, and a long chain of events is hard to see as a whole.",
					"Here, the publisher waits for every subscriber, so a slow one delays it.",
					"An event can be lost. If the program stops after the change is saved but before the event is sent, nobody reacts.",
				]}
				useWhen={[
					"One change starts several reactions that do not depend on each other.",
					"The publisher does not need to know the result.",
				]}
				avoidWhen={[
					"You need an answer, or you expect one precise action. That is a command, even if you call it an event.",
					"The steps must happen in a fixed order. Write them one after the other, where people can read them.",
				]}
				sources={patternSources.eventBus}
			/>
		</div>
	</>
);
