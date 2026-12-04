import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { eventSourcingVocabulary } from "./eventSourcingExplanations.tsx";

export const eventSourcingPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About Event Sourcing</h2>
		<IntroText vocabulary={eventSourcingVocabulary}>
			Every change is stored as an event, and the current state is not stored at
			all. To get an item, ItemRepository replays its events.
		</IntroText>
		<IntroText vocabulary={eventSourcingVocabulary}>
			<strong>Benefit:</strong> the events are a complete audit log, and you can
			see an item as it was at any point in the past. No information is lost.
		</IntroText>
		<IntroText vocabulary={eventSourcingVocabulary}>
			<strong>Cost:</strong> the code must understand old events forever, long
			histories need snapshots to load quickly, and searching across items needs
			a separate read model.
		</IntroText>
		<p className={styles.hint}>
			Try changing the color of item-1, then get it as of event 1.
		</p>
	</div>
);
