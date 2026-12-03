import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import patternsStyles from "../Explanation.module.css";
import styles from "../PatternIntro.module.css";

export const coffeeShopIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 0: Transaction Script</h2>
		<p className={styles.body}>
			A coffee shop takes orders, prepares them, and hands them over. Each use
			case is one <span className={patternsStyles.controller}>controller</span>{" "}
			that does everything itself. See the{" "}
			<Link className={styles.link} to="/transaction-script">
				Transaction Script pattern
			</Link>{" "}
			on its own.
		</p>
		<p className={styles.body}>
			Compare the status checks in the StartPreparing, MarkReady, and PickUp
			controllers. The order lifecycle is spread across three scripts.
		</p>
		<p className={styles.body}>
			<strong>Benefit:</strong> few components and direct calls. You can read a
			whole use case in one place.
		</p>
		<p className={styles.body}>
			<strong>Cost:</strong> every new rule must be repeated in each script that
			needs it. For many systems, that is the right trade-off.
		</p>
		<p className={styles.hint}>Try picking up order-1 before it is ready.</p>
	</div>
);
