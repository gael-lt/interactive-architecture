import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
import { projectionVocabulary } from "./projectionExplanations.tsx";

export const projectionPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Read Model Projection</h2>
		<IntroText vocabulary={projectionVocabulary}>
			A read model is a table made for reading, separate from the one that
			changes are written to. A projection keeps it up to date by reacting to
			events.
		</IntroText>
		<PatternImprovement
			vocabulary={projectionVocabulary}
			improvement={patternImprovements.projection}
		/>
		<IntroText vocabulary={projectionVocabulary}>
			Here an event says that one item changed color. ItemsByColorProjection
			uses it to keep the items grouped by color.
		</IntroText>
		<IntroText vocabulary={projectionVocabulary}>
			<strong>Other implementations:</strong> the read model can be in the same
			database or in another one. It can be updated by an event handler, by a
			separate process, or by the database itself, with a trigger or a
			materialized view.
		</IntroText>
		<p className={styles.hint}>
			Try changing the color of an item, then find the items of that color.
		</p>
		<TradeOffs
			vocabulary={projectionVocabulary}
			gains={[
				"Reads are fast. The answer is already prepared, so a read needs no join or calculation.",
				"Reads and writes no longer compete, and you can tune, scale, or change each side without touching the other.",
				"One event can feed many read models, each made for one question.",
			]}
			losses={[
				"The same information is stored twice, and there is more code to keep both copies in agreement.",
				"Here, the copy is out of date until the projection has run. This is called eventual consistency. You can avoid it by updating both in one transaction, but then each change takes longer.",
				"The projection must cope with problems: an event that arrives twice, an event that never arrives, or a bug that fills the read model with wrong data.",
			]}
			useWhen={[
				"A screen needs data in a very different shape from the way it is saved.",
				"There are many more reads than writes, and they are slow.",
			]}
			avoidWhen={[
				"A normal query, perhaps with an index, is fast enough.",
				"Readers must always see the latest change.",
			]}
			sources={patternSources.projection}
		/>
	</div>
);
