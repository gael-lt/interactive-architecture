import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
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
		<IntroText vocabulary={coffeeShopVocabulary}>
			Compare the status checks in StartPreparingController,
			MarkReadyController, and PickUpController. The order lifecycle is spread
			across three scripts.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Benefit:</strong> few components and direct calls. You can read a
			whole use case in one place.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> every new rule must be repeated in each script that
			needs it. For many systems, that is the right trade-off.
		</IntroText>
		<p className={styles.hint}>Try picking up order-1 before it is ready.</p>
	</div>
);
