import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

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
		<IntroText vocabulary={coffeeShopVocabulary}>
			The controllers shrink to three moves: load an order, ask it to act, and
			save it.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> the repository returns aggregates, which only
			writes need. GetOrderController and GetPickupScreenController still read
			rows straight from the database.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Benefit:</strong> the mapping is written once, and the controllers
			that change orders no longer know how orders are stored.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> one more component between the controllers and the
			database, so each load and each save takes more steps to follow.
		</IntroText>
		<p className={styles.hint}>
			Try preparing order-1. See who turns the row into an order.
		</p>
	</div>
);
