import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { queryVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

export const coffeeShopProjectionIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 7: Projection and CQRS</h2>
		<IntroText vocabulary={queryVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/event-bus">
				previous stage
			</Link>
			, commands and queries shared the orders table. A change made for one side
			affected the other. Now each side has its own model. This is called CQRS.
		</IntroText>
		<PatternImprovement
			vocabulary={queryVocabulary}
			improvement={patternImprovements.projection}
		/>
		<IntroText vocabulary={queryVocabulary}>
			Commands write to the orders table. Two projections react to the events
			and fill the order_status and pickup_screen tables, the only ones that
			queries read. See the{" "}
			<Link className={styles.link} to="/projection">
				Read Model Projection pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			<strong>Other implementations:</strong> this is only one way to do it. The
			read models could live in another database, such as a search engine or a
			cache. A separate process could update them, or the database itself, with
			a trigger or a materialized view.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			<strong>Eventual consistency:</strong> the read models change just after
			the orders table, not with it. In between, a query gets the old answer.
			Commands are safe, because they never use the read models.
		</IntroText>
		<p className={styles.hint}>
			Try marking order-2 as ready. Watch the orders table change first, then
			the read models.
		</p>
		<TradeOffs
			vocabulary={queryVocabulary}
			gains={[
				"Reads are fast. They need no join or calculation and do not compete with writes for the same rows. You can index and scale each side separately.",
				"Queries no longer depend on the orders table. You can change how orders are stored without touching a screen, or add a screen without touching a command.",
			]}
			losses={[
				"There is more code and duplicated data. A new piece of information may have to be added to an event, a projection, and a table.",
				"Every screen must accept answers that are slightly old. Someone can mark an order as ready and not see it on the screen at once.",
				"If an event is lost, a read model stays wrong until someone repairs it.",
			]}
			useWhen={[
				"Reads and writes are very different, in shape or in number. Even then, use it only for the part of the system that needs it.",
			]}
			avoidWhen={[
				"One model serves both sides well, as in most systems. A small shop like this one does not need CQRS.",
			]}
			sources={patternSources.projection}
		/>
	</div>
);
