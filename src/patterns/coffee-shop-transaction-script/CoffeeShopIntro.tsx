import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { coffeeShopVocabulary } from "./coffeeShopExplanations.tsx";

export const coffeeShopIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 0: Transaction Script</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			A coffee shop takes orders, prepares them, and hands them over. Each use
			case is one controller that does everything itself. See the{" "}
			<Link className={styles.link} to="/transaction-script">
				Transaction Script pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.transactionScript}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			Compare the status checks in StartPreparingController,
			MarkReadyController, and PickUpController. The order lifecycle is spread
			across three scripts.
		</IntroText>
		<p className={styles.hint}>Try picking up order-1 before it is ready.</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"There are few components and only direct calls. MarkReadyController alone tells you everything that happens when an order is ready.",
				"A new use case is one new script. You can add it without learning the rest of the shop.",
			]}
			losses={[
				"The order lifecycle is written nowhere as a whole. You have to read three scripts to discover it.",
				"The three status checks can drift apart. If one is wrong, an order can skip a step and nothing will notice.",
				"The notification is part of the script. If it is slow, the barista waits.",
			]}
			useWhen={[
				"The shop stays this small. For many systems, this is the right design, and the next stages would only add work.",
			]}
			avoidWhen={[
				"New statuses, such as cancelled or refunded, are coming. Each one would change several scripts.",
			]}
			sources={patternSources.transactionScript}
		/>
	</div>
);
