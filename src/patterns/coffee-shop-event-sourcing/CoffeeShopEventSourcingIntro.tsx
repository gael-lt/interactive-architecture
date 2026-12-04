import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

export const coffeeShopEventSourcingIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 8: Event Sourcing</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/projection">
				previous stage
			</Link>
			, every change was published as an event, but the database kept only the
			latest status of each order. How the order got there was lost.
		</IntroText>
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.eventSourcing}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			Now the database keeps the events themselves. To load an order,
			OrderRepository replays its events. To save it, OrderRepository adds the
			new ones. Commands, projections, and queries work as before. See the{" "}
			<Link className={styles.link} to="/event-sourcing">
				Event Sourcing pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. Watch its events being replayed, then a new
			one being added.
		</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"The events are the data, not a log written next to it. The history cannot disagree with the orders.",
				"Replay the events up to any point to see an order as it was then. This also helps to understand a bug after it happened.",
				"Events say what happened, not only what the data is now. They can answer questions that nobody had thought of, such as how long customers wait, if each event also stores its time.",
				"The read models can be deleted and built again from the events, or a new one can be filled with the whole past.",
			]}
			losses={[
				"Old events stay for years, so the code must still understand them when their format changes.",
				"A replay must never repeat side effects, such as notifying a customer again.",
				"The database is harder to read by hand. Commands store a list of events, not the current status.",
				"Very long histories are slow to replay without snapshots. An order has only four events, so this shop would never need them.",
			]}
			useWhen={["The history has value, as in accounting or health care."]}
			avoidWhen={[
				"You only need to know what to prepare next. A small shop like this one does not need it.",
			]}
			sources={patternSources.eventSourcing}
		/>
	</div>
);
