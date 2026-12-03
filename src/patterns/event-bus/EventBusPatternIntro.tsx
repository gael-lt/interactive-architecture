import type { ReactNode } from "react";
import patternsStyles from "../Explanation.module.css";
import styles from "../PatternIntro.module.css";

export const eventPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Event Bus</h2>
			<p className={styles.body}>
				An <span className={patternsStyles.event}>Event</span> is an object that
				describes something that has already happened. An{" "}
				<span className={patternsStyles.eventBus}>Event Bus</span> receives{" "}
				<span className={patternsStyles.event}>events</span> from publishers and
				broadcasts them to every{" "}
				<span className={patternsStyles.eventHandler}>subscriber</span> that has
				registered interest in that event type.
			</p>
			<p className={styles.body}>
				Producers stay decoupled from consumers: the{" "}
				<span className={patternsStyles.client}>publisher</span> only knows how
				to emit <span className={patternsStyles.event}>events</span>, the{" "}
				<span className={patternsStyles.eventHandler}>subscribers</span> only
				know how to react to them, and the{" "}
				<span className={patternsStyles.eventBus}>bus</span> owns the wiring in
				between.
			</p>
			<p className={styles.body}>
				<strong>Benefit:</strong> you can add a new reaction to an event without
				touching the publisher.
			</p>
			<p className={styles.body}>
				<strong>Cost:</strong> the publisher's code no longer shows what happens
				next. You have to look up who subscribed.
			</p>
			<p className={styles.hint}>
				Click a button on the diagram to step through a broadcast.
			</p>
		</div>
	</>
);
