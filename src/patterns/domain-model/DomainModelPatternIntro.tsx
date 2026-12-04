import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { domainModelVocabulary } from "./domainModelExplanations.tsx";

export const domainModelPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Domain Model</h2>
		<IntroText vocabulary={domainModelVocabulary}>
			A Domain Model describes a business with objects that hold both data and
			rules. An aggregate is one of these objects: the only way to change it is
			to ask it.
		</IntroText>
		<PatternImprovement
			vocabulary={domainModelVocabulary}
			improvement={patternImprovements.domainModel}
		/>
		<IntroText vocabulary={domainModelVocabulary}>
			Here the Item is an aggregate, and its rule is that a star must be amber.
			Two clients change the item in different ways, and both go through the
			same check.
		</IntroText>
		<p className={styles.hint}>
			Try changing the shape to a star while the item is teal.
		</p>
		<TradeOffs
			vocabulary={domainModelVocabulary}
			gains={[
				"Each rule is written once, next to the data it protects. A new client that changes the item gets the check for free.",
				"An item is never in an invalid state, so the rest of the code does not have to check it again.",
				"Rules can be tested without a database, because the item only needs its own data.",
			]}
			losses={[
				"The item is no longer plain data, so something has to convert it when it is stored and loaded.",
				"Some rules do not fit. To check that a name is unique, for example, you need every other item, which this one does not have.",
				"It takes time to find the right boundaries. An aggregate that holds too much is slow to load, and people who change it get in each other's way.",
			]}
			useWhen={[
				"The rules are complex, change often, or involve several values at once.",
				"Several use cases change the same data.",
			]}
			avoidWhen={[
				"The program mostly saves and shows forms. Objects with no behavior would bring the cost of this pattern without its benefits.",
				"You only read data. Reading breaks no rule.",
			]}
			sources={patternSources.domainModel}
		/>
	</div>
);
