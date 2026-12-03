import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { repositoryVocabulary } from "./repositoryExplanations.tsx";

export const repositoryPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Repository</h2>
		<IntroText vocabulary={repositoryVocabulary}>
			A Repository makes stored objects look like a simple collection: get one,
			or save one. It hides how they are stored.
		</IntroText>
		<IntroText vocabulary={repositoryVocabulary}>
			Here the clients use items with a shape and a color, while the database
			keeps both in one text column. ItemRepository translates between them.
		</IntroText>
		<IntroText vocabulary={repositoryVocabulary}>
			<strong>Benefit:</strong> the mapping is written once, and you can change
			the storage without touching the clients.
		</IntroText>
		<IntroText vocabulary={repositoryVocabulary}>
			<strong>Cost:</strong> one more component to go through, even when the
			rows and the items look almost the same.
		</IntroText>
		<p className={styles.hint}>
			Try updating an item, and watch its row in the database.
		</p>
	</div>
);
