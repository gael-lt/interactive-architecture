import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";
import { transactionScriptVocabulary } from "./transactionScriptExplanations.tsx";

export const transactionScriptPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Transaction Script</h2>
			<IntroText vocabulary={transactionScriptVocabulary}>
				The Transaction Script pattern organizes business logic into a series of
				procedural scripts, each handling a single use case from start to
				finish. Unlike the Bus patterns, there is no intermediary: each client
				calls its controller directly.
			</IntroText>
			<IntroText vocabulary={transactionScriptVocabulary}>
				Each use case gets its own script. The UpdateItemController handles
				updates end-to-end: validation, persistence through the Database, and
				returning confirmation. The ReadItemController does the same for reads.
			</IntroText>
			<IntroText vocabulary={transactionScriptVocabulary}>
				The Database state is always visible in the table beside the cylinder.
				Watch how it changes as you step through the update flow.
			</IntroText>
			<IntroText vocabulary={transactionScriptVocabulary}>
				<strong>Benefit:</strong> few components and direct calls. You can read
				a whole use case in one place.
			</IntroText>
			<IntroText vocabulary={transactionScriptVocabulary}>
				<strong>Cost:</strong> when several scripts need the same rule, each one
				repeats it.
			</IntroText>
			<p className={styles.hint}>
				Use the selectors and buttons to step through a transaction.
			</p>
		</div>
	</>
);
