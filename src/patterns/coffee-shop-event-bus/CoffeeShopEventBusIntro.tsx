import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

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
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.eventBus}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			The Order records each change as an event, such as OrderMarkedReady. The
			handler returns it. After the commit, PublishingMiddleware sends it to the
			event bus, and NotifyCustomerWhenOrderIsReady reacts.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> every change publishes an event, even when nobody
			has subscribed to it yet.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. See when the customer is told.
		</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"You can add a reaction, such as loyalty points, without touching a handler.",
				"Customers only hear about changes that are committed.",
			]}
			losses={[
				"A handler's code no longer shows what happens next.",
				"A reaction that fails no longer undoes the change. The order is ready, even if the customer was never told.",
				"If the program stops just after the commit, the event is lost. A common solution is an outbox: save the event in the same transaction, then send it from there.",
			]}
			useWhen={[
				"A change has side effects that can happen a little later, such as notifying someone.",
			]}
			avoidWhen={[
				"The reaction must succeed together with the change. For example, taking a payment is not something to lose.",
			]}
			sources={patternSources.eventBus}
		/>
	</div>
);
