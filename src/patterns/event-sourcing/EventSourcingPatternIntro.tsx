import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { eventSourcingVocabulary } from "./eventSourcingExplanations.tsx";

export const eventSourcingPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About Event Sourcing</h2>
		<IntroText vocabulary={eventSourcingVocabulary}>
			Event Sourcing stores every change as an event, and does not store the
			current state. To get the current state, you replay the events.
		</IntroText>
		<PatternImprovement
			vocabulary={eventSourcingVocabulary}
			improvement={patternImprovements.eventSourcing}
		/>
		<IntroText vocabulary={eventSourcingVocabulary}>
			A bank account works the same way: the balance is the result of every
			payment, and a mistake is corrected with a new payment, not by erasing the
			old one.
		</IntroText>
		<p className={styles.hint}>
			Try changing the color of item-1, then get it as of event 1.
		</p>
		<TradeOffs
			vocabulary={eventSourcingVocabulary}
			gains={[
				"The events are a complete audit log. They are the data itself, so the log cannot disagree with it.",
				"You can see an item as it was at any point in the past, which also helps to understand a bug after it happened.",
				"Every recorded change is kept, so you can answer questions that nobody had thought of at the time.",
			]}
			losses={[
				"Events stay for years, so the code must still understand the old ones after their format changes.",
				"You cannot simply search for all the rose items. Searching across items needs a separate read model.",
				"Deleting is difficult. If an event contains personal data, you need a plan for removing it.",
				"Replaying takes time when an item has a very long history. Snapshots help, but most items never need them.",
			]}
			useWhen={[
				"The history has value for the business, as in accounting, health care, or logistics.",
				"People often ask how something got into its current state.",
			]}
			avoidWhen={[
				"Only the current state matters. A table, perhaps with a simple log, costs much less.",
				"You want it as a way for systems to talk to each other. Stored events are private, like tables. Publish other events for the outside world.",
			]}
			sources={patternSources.eventSourcing}
		/>
	</div>
);
