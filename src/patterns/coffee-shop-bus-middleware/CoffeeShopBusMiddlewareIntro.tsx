import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coffeeShopVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import styles from "../PatternIntro.module.css";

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
		<IntroText vocabulary={coffeeShopVocabulary}>
			Each command goes through LoggingMiddleware and TransactionMiddleware
			before it reaches its handler. The controllers and handlers did not
			change.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Note:</strong> reads still skip the bus, so they are not logged.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Benefit:</strong> every command, including future ones, is logged,
			and saved completely or not at all.
		</IntroText>
		<IntroText vocabulary={coffeeShopVocabulary}>
			<strong>Cost:</strong> every command takes more steps, the order of the
			middleware matters, and a handler's code no longer shows all that happens.
		</IntroText>
		<p className={styles.hint}>
			Try picking up order-1. See how the transaction ends.
		</p>
	</div>
);
