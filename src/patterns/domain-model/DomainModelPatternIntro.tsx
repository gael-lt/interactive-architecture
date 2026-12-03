import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { domainModelVocabulary } from "./domainModelExplanations.tsx";

export const domainModelPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Domain Model</h2>
		<IntroText vocabulary={domainModelVocabulary}>
			A Domain Model puts business rules next to the data they protect. The Item
			here is an aggregate: the only way to change it is to ask it.
		</IntroText>
		<IntroText vocabulary={domainModelVocabulary}>
			Its rule is that a star must be amber. Two clients change the item in
			different ways, and both go through the same check.
		</IntroText>
		<IntroText vocabulary={domainModelVocabulary}>
			<strong>Benefit:</strong> the rule is written once, and a new client that
			changes the item gets it for free.
		</IntroText>
		<IntroText vocabulary={domainModelVocabulary}>
			<strong>Cost:</strong> the item is no longer plain data, so something has
			to convert it when it is stored.
		</IntroText>
		<p className={styles.hint}>
			Try changing the shape to a star while the item is teal.
		</p>
	</div>
);
