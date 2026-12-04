import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

export const coffeeShopBusMiddlewareIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 4: Bus Middleware</h2>
		<IntroText vocabulary={coffeeShopVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/command-bus">
				previous stage
			</Link>
			, logging and transactions would have to be copied into every handler. Now
			the bus does this work around all of them. See the{" "}
			<Link className={styles.link} to="/bus-middleware">
				Bus Middleware pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<PatternImprovement
			vocabulary={coffeeShopVocabulary}
			improvement={patternImprovements.busMiddleware}
		/>
		<IntroText vocabulary={coffeeShopVocabulary}>
			Each command goes through LoggingMiddleware and TransactionMiddleware
			before it reaches its handler. The controllers and handlers did not
			change.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> reads still skip the bus, so they are not logged.
		</IntroText>
		<p className={styles.hint}>
			Try picking up order-1. See how the transaction ends.
		</p>
		<TradeOffs
			vocabulary={coffeeShopVocabulary}
			gains={[
				"Every command, including future ones, is logged, and saved completely or not at all.",
				"The controllers and handlers did not change. The new behavior was added around them.",
			]}
			losses={[
				"Every command takes more steps, even a refused one.",
				"The order of the middleware matters, and it is decided far from the handlers it affects.",
				"The transaction now lasts as long as the handler, including the notification. A slow notification keeps the transaction open.",
			]}
			useWhen={[
				"Handlers save several things that must succeed together, or you need a record of every change.",
			]}
			avoidWhen={[
				"Each handler saves one row. The database already saves a single row completely or not at all.",
			]}
			sources={patternSources.busMiddleware}
		/>
	</div>
);
