import type { ReactNode } from "react";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";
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
			<PatternImprovement
				vocabulary={transactionScriptVocabulary}
				improvement={patternImprovements.transactionScript}
			/>
			<IntroText vocabulary={transactionScriptVocabulary}>
				Each use case gets its own script. The UpdateItemController handles
				updates end-to-end: validation, persistence through the Database, and
				returning confirmation. The ReadItemController does the same for reads.
			</IntroText>
			<IntroText vocabulary={transactionScriptVocabulary}>
				The Database state is always visible in the table beside the cylinder.
				Watch how it changes as you step through the update flow.
			</IntroText>
			<p className={styles.hint}>
				Use the selectors and buttons to step through a transaction.
			</p>
			<TradeOffs
				vocabulary={transactionScriptVocabulary}
				gains={[
					"You can read a whole use case in one place, from the request to the answer. There is no layer to jump through.",
					"It is quick to write and easy to learn. A new developer only needs to know the language and the database.",
					"Each script stands alone, so a change to one use case rarely breaks another.",
				]}
				losses={[
					"Nothing protects a rule. Scripts can share a function that checks it, but a new script can forget to call that function.",
					"The data has no behavior of its own. To know what can happen to an item, you have to read every script that changes it.",
					"Logic and storage are mixed, so testing a rule usually needs a database.",
				]}
				useWhen={[
					"The logic is simple: check the input, save it, answer.",
					"The use cases have little in common, or the program is small or will not live long.",
				]}
				avoidWhen={[
					"Several scripts change the same data and must follow the same rules. A Domain Model gives those rules one home.",
					"Scripts keep growing new conditions, and each change means editing several of them.",
				]}
				sources={patternSources.transactionScript}
			/>
		</div>
	</>
);
