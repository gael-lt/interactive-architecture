import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

export const coffeeShopCommandBusIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 3: Command Bus</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/repository">
				previous stage
			</Link>
			, the controllers that change orders knew every collaborator they needed.
			Now they only know the command bus. See the{" "}
			<Link className={styles.link} to="/command-bus">
				Command Bus pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			Each controller turns a request into a command, such as MarkReady. The bus
			finds its handler, which loads the order, asks it to act, and saves it.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> only writes are commands. GetOrderController and
			GetPickupScreenController skip the bus and still read rows straight from
			the database.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Benefit:</strong> every change enters through one place, and a
			handler can gain a collaborator without touching its controller.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> every change needs a command and a handler, takes
			more steps to follow, and the controller's code no longer shows what runs.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. See who tells the customer.
		</p>
	</div>
);
