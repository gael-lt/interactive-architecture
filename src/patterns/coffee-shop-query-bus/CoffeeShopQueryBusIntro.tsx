import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { queryVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

export const coffeeShopQueryBusIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 5: Query Bus</h2>
		<IntroText vocabulary={queryVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/bus-middleware">
				previous stage
			</Link>
			, reads skipped the bus, so they were not logged. Now they have a bus of
			their own. See the{" "}
			<Link className={styles.link} to="/query-bus">
				Query Bus pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			GetOrderController and GetPickupScreenController now send a query. The
			query bus logs it, then GetOrderHandler or GetPickupScreenHandler reads
			the database.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			<strong>Note:</strong> both buses still use the same database. The pickup
			screen still loads whole orders to show only names.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			<strong>Benefit:</strong> every read is logged, and you can change where
			an answer comes from without touching its controller.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			<strong>Cost:</strong> every read needs a query and a handler, and even a
			simple one takes many more steps.
		</IntroText>
		<p className={styles.hint}>
			Try getting order-1. Compare its path with picking it up.
		</p>
	</div>
);
