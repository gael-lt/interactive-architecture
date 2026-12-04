import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { repositoryVocabulary } from "./repositoryExplanations.tsx";

export const repositoryPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Repository</h2>
		<IntroText vocabulary={repositoryVocabulary}>
			A Repository makes stored objects look like a simple collection: get one,
			or save one. It hides how they are stored.
		</IntroText>
		<PatternImprovement
			vocabulary={repositoryVocabulary}
			improvement={patternImprovements.repository}
		/>
		<IntroText vocabulary={repositoryVocabulary}>
			Here the clients use items with a shape and a color, while the database
			keeps both in one text column. ItemRepository translates between them.
		</IntroText>
		<p className={styles.hint}>
			Try updating an item, and watch its row in the database.
		</p>
		<TradeOffs
			vocabulary={repositoryVocabulary}
			gains={[
				"The mapping is written once. You can change how items are stored without touching the clients.",
				"Clients are easy to test. A test can use a repository that keeps its items in memory.",
				"Clients read like the problem they solve: get an item, change it, save it.",
			]}
			losses={[
				"There is one more component to write and to go through, even when the rows and the items look almost the same.",
				"It hides the database, including its strengths. Loading many items one by one is easy to write and slow to run.",
				"It tends to grow. Each new screen asks for one more search method, until the repository no longer looks like a collection.",
			]}
			useWhen={[
				"You have a Domain Model, and its objects are loaded and saved as a whole.",
				"You want to test business logic without a database.",
			]}
			avoidWhen={[
				"The program is simple CRUD. A library that reads and writes rows already does the job.",
				"You need reports or lists. A direct query is simpler and faster than loading whole objects.",
			]}
			sources={patternSources.repository}
		/>
	</div>
);
