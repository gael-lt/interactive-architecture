import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

export const coffeeShopRepositoryIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 2: Repository</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/domain-model">
				previous stage
			</Link>
			, four controllers repeated the mapping between rows and orders. Now
			OrderRepository owns it. See the{" "}
			<Link className={styles.link} to="/repository">
				Repository pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.repository}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			The controllers shrink to three moves: load an order, ask it to act, and
			save it.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> the repository returns aggregates, which only
			writes need. GetOrderController and GetPickupScreenController still read
			rows straight from the database.
		</IntroText>
		<p className={styles.hint}>
			Try preparing order-1. See who turns the row into an order.
		</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"The mapping is written once, in OrderRepository. Before, a new column meant editing four controllers.",
				"The controllers that change orders no longer know how orders are stored. Stage 8 will use this to replace the storage.",
				"You can test a controller with a repository that keeps its orders in memory.",
			]}
			losses={[
				"There is one more component between the controllers and the database, so each load and each save takes more steps to follow.",
				"The shop now has two ways to reach the database: the repository for changes and direct reads for screens.",
			]}
			useWhen={[
				"You have aggregates such as Order, and several use cases load and save them.",
			]}
			avoidWhen={[
				"You only show data. That is why the two reading controllers do not use it here.",
			]}
			sources={patternSources.repository}
		/>
	</div>
);
