import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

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
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.commandBus}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			Each controller turns a request into a command, such as MarkReady. The bus
			finds its handler, which loads the order, asks it to act, and saves it.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> only writes are commands. GetOrderController and
			GetPickupScreenController skip the bus and still read rows straight from
			the database.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. See who tells the customer.
		</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"A handler can gain a collaborator without touching its controller. The controller only knows the command bus.",
				"Every change to an order enters through one place. The next stage uses this to add logging and transactions.",
				"The same commands could come from a phone app or a kiosk. The handlers would not change.",
			]}
			losses={[
				"Every change needs a command and a handler, and takes more steps to follow.",
				"The controller's code no longer shows what runs after it sends the command.",
			]}
			useWhen={[
				"Several kinds of clients change orders, or every change needs the same work around it.",
			]}
			avoidWhen={[
				"The shop has one counter and four actions. At this size, a controller could call its handler directly.",
			]}
			sources={patternSources.commandBus}
		/>
	</div>
);
