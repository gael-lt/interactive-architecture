import type { ReactNode } from "react";
import patternsStyles from "../Explanation.module.css";
import styles from "../PatternIntro.module.css";

export const domainModelPatternIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>About the Domain Model</h2>
		<p className={styles.body}>
			A Domain Model puts business rules next to the data they protect. The{" "}
			<span className={patternsStyles.aggregate}>Item</span> here is an
			aggregate: the only way to change it is to ask it.
		</p>
		<p className={styles.body}>
			Its rule is that a star must be amber. Two{" "}
			<span className={patternsStyles.client}>clients</span> change the item in
			different ways, and both go through the same check.
		</p>
		<p className={styles.body}>
			<strong>Benefit:</strong> the rule is written once, and a new client that
			changes the item gets it for free.
		</p>
		<p className={styles.body}>
			<strong>Cost:</strong> the item is no longer plain data, so something has
			to convert it when it is stored.
		</p>
		<p className={styles.hint}>
			Try changing the shape to a star while the item is teal.
		</p>
	</div>
);
