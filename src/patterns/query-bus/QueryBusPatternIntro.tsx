import type { ReactNode } from "react";
import patternsStyles from "../Explanation.module.css";
import styles from "../PatternIntro.module.css";

export const queryBusPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Query Bus</h2>
			<p className={styles.body}>
				A <span className={patternsStyles.query}>Query</span> is an object that
				describes a read request. A{" "}
				<span className={patternsStyles.queryBus}>Query Bus</span> receives{" "}
				<span className={patternsStyles.query}>queries</span> from producers and
				routes them to the one{" "}
				<span className={patternsStyles.queryHandler}>handler</span> that knows
				how to answer each kind.
			</p>
			<p className={styles.body}>
				In this example, the bus has two handlers registered: one for colors and
				one for shapes. Each query is routed to its matching handler, which
				returns the requested data back through the bus.
			</p>
			<p className={styles.body}>
				Unlike commands and events, queries <strong>return data</strong>. The{" "}
				<span className={patternsStyles.queryBus}>bus</span> forwards the result
				back to the <span className={patternsStyles.client}>client</span>, so
				producers stay decoupled from consumers while still receiving the
				information they need.
			</p>
			<p className={styles.body}>
				<strong>Benefit:</strong> you can change where an answer comes from
				without touching the client that asks.
			</p>
			<p className={styles.body}>
				<strong>Cost:</strong> every new question needs a query and a handler,
				even for a simple read.
			</p>
			<p className={styles.hint}>
				Click a button on the diagram to step through a query dispatch.
			</p>
		</div>
	</>
);
