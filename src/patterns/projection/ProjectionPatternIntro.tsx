import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { projectionVocabulary } from "./projectionExplanations.tsx";

export const projectionPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Read Model Projection</h2>
		<IntroText vocabulary={projectionVocabulary}>
			A read model is a table made for reading, separate from the one that
			changes are written to. A projection keeps it up to date by reacting to
			events.
		</IntroText>
		<IntroText vocabulary={projectionVocabulary}>
			Here an event says that one item changed color. ItemsByColorProjection
			uses it to keep the items grouped by color.
		</IntroText>
		<IntroText vocabulary={projectionVocabulary}>
			<strong>Benefit:</strong> reads and writes no longer compete, and you can
			tune, scale, or change each side without touching the other.
		</IntroText>
		<IntroText vocabulary={projectionVocabulary}>
			<strong>Cost:</strong> the same information is stored twice, and the copy
			is out of date until the projection has run. This is called eventual
			consistency.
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
	</div>
);
