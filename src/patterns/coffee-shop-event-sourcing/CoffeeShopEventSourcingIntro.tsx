import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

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
		<IntroText vocabulary={coffeeShopVocabulary}>
			Now the database keeps the events themselves. To load an order,
			OrderRepository replays its events. To save it, OrderRepository adds the
			new ones. Commands, projections, and queries work as before. See the{" "}
			<Link className={styles.link} to="/event-sourcing">
				Event Sourcing pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Audit:</strong> the events are the data, not a log written next to
			it. The history cannot disagree with the orders.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Past states:</strong> replay the events up to any point to see an
			order as it was then. This also helps to understand a bug after it
			happened.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>No lost information:</strong> events say why the data changed, not
			only what it is now. They can answer questions that nobody had thought of
			when they were stored.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> old events stay forever, so the code must still
			understand them when their format changes. Long histories are slow to
			replay without snapshots. A replay must also never repeat side effects,
			such as notifying a customer again.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>When to use it:</strong> when the history has value, as in
			accounting or health care. A small shop like this one does not need it.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. Watch its events being replayed, then a new
			one being added.
		</p>
	</div>
);
