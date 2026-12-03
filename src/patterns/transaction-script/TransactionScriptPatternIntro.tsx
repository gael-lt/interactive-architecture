import type { ReactNode } from "react";
import patternsStyles from "../Explanation.module.css";
import styles from "../PatternIntro.module.css";

export const transactionScriptPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Transaction Script</h2>
			<p className={styles.body}>
				The{" "}
				<span className={patternsStyles.controller}>Transaction Script</span>{" "}
				pattern organizes business logic into a series of procedural scripts,
				each handling a single use case from start to finish. Unlike the Bus
				patterns, there is no intermediary: each{" "}
				<span className={patternsStyles.transactionClient}>client</span> calls
				its <span className={patternsStyles.controller}>controller</span>{" "}
				directly.
			</p>
			<p className={styles.body}>
				Each use case gets its own script. The{" "}
				<span className={patternsStyles.controller}>UpdateItemController</span>{" "}
				handles updates end-to-end: validation, persistence through the{" "}
				<span className={patternsStyles.database}>Database</span>, and returning
				confirmation. The{" "}
				<span className={patternsStyles.controller}>ReadItemController</span>{" "}
				does the same for reads.
			</p>
			<p className={styles.body}>
				The <span className={patternsStyles.database}>Database</span> state is
				always visible in the table beside the cylinder. Watch how it changes as
				you step through the update flow.
			</p>
			<p className={styles.body}>
				<strong>Benefit:</strong> few components and direct calls. You can read
				a whole use case in one place.
			</p>
			<p className={styles.body}>
				<strong>Cost:</strong> when several scripts need the same rule, each one
				repeats it.
			</p>
			<p className={styles.hint}>
				Use the selectors and buttons to step through a transaction.
			</p>
		</div>
	</>
);
