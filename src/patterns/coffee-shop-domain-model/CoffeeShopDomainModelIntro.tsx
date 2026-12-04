import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

export const coffeeShopDomainModelIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 1: Domain Model</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/transaction-script">
				previous stage
			</Link>
			, three controllers each carried a copy of the status check. Now the Order
			aggregate owns the rules. See the{" "}
			<Link className={styles.link} to="/domain-model">
				Domain Model pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.domainModel}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			The controllers load a row, turn it into an order, ask it to act, and turn
			it back into a row.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> the aggregate is only there for writes. Reads
			change nothing, so they have no rule to protect: GetOrderController and
			GetPickupScreenController go straight to the database.
		</IntroText>
		<p className={styles.hint}>
			Try picking up order-1 before it is ready. See who refuses.
		</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"The whole order lifecycle is in one class. You can read it, test it, and change it there.",
				"No controller can forget a status check, as long as it changes the order through the aggregate.",
				"The code now speaks like the shop: an order is marked ready, and not just given a new status.",
			]}
			losses={[
				"Every controller that changes an order repeats the mapping between rows and orders. The next stage fixes this.",
				"To follow one request, you now read two files: the controller and the order.",
			]}
			useWhen={[
				"Orders have a lifecycle to protect, and several people change them. That is already true in this shop.",
			]}
			avoidWhen={[
				"An order is only a note that is saved and shown again. A row would be enough.",
			]}
			sources={patternSources.domainModel}
		/>
	</div>
);
