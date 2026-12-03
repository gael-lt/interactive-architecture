import type { ReactNode } from "react";
import patternsStyles from "../Explanation.module.css";
import styles from "../PatternIntro.module.css";

export const commandBusPatternIntro: ReactNode = (
	<>
		<div className={styles.intro}>
			<h2 className={styles.heading}>About the Command Bus</h2>
			<p className={styles.body}>
				A <span className={patternsStyles.command}>Command</span> is an object
				that describes an intent to change state. A{" "}
				<span className={patternsStyles.commandBus}>Command Bus</span> receives{" "}
				<span className={patternsStyles.command}>commands</span> from producers
				and routes them to the one{" "}
				<span className={patternsStyles.commandHandler}>handler</span> that
				knows how to execute each kind.
			</p>
			<p className={styles.body}>
				Producers stay decoupled from consumers: the{" "}
				<span className={patternsStyles.client}>client</span> only knows how to
				build <span className={patternsStyles.command}>commands</span>, the{" "}
				<span className={patternsStyles.command}>handlers</span> only know how
				to execute them, and the{" "}
				<span className={patternsStyles.commandBus}>bus</span> owns the wiring
				in between.
			</p>
			<p className={styles.body}>
				<strong>Benefit:</strong> you can replace a handler without touching the
				client that sends the command.
			</p>
			<p className={styles.body}>
				<strong>Cost:</strong> every new action needs a command and a handler,
				and the client's code no longer shows which handler runs.
			</p>
			<p className={styles.hint}>
				Click a button on the diagram to step through a dispatch.
			</p>
		</div>
	</>
);
