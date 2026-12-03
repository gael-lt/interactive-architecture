import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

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
		<IntroText vocabulary={coffeeShopVocabulary}>
			The controllers load a row, turn it into an order, ask it to act, and turn
			it back into a row.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> the aggregate is only there for writes. Reads
			change nothing, so they have no rule to protect: GetOrderController and
			GetPickupScreenController go straight to the database.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Benefit:</strong> each rule is written once, in the order, and no
			controller that changes an order through it can forget the check.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> one more component, and every controller that
			changes an order repeats the mapping between rows and orders.
		</IntroText>
		<p className={styles.hint}>
			Try picking up order-1 before it is ready. See who refuses.
		</p>
	</div>
);
