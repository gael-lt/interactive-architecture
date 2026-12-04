import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

export const coffeeShopEventBusIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 6: Event Bus</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/query-bus">
				previous stage
			</Link>
			, MarkReadyHandler told the customer itself, before the change was
			committed. Now it saves the order and returns an event. See the{" "}
			<Link className={styles.link} to="/event-bus">
				Event Bus pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			The Order records each change as an event, such as OrderMarkedReady. The
			handler returns it. After the commit, PublishingMiddleware sends it to the
			event bus, and NotifyCustomerWhenOrderIsReady reacts.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> every change publishes an event, even when nobody
			has subscribed to it yet.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Benefit:</strong> you can add a reaction without touching a
			handler, and customers only hear about changes that are committed.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> a handler's code no longer shows what happens next,
			and a reaction that fails no longer undoes the change.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. See when the customer is told.
		</p>
	</div>
);
