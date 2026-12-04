import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { queryVocabulary } from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import { IntroText } from "../IntroText.tsx";
import { PatternImprovement } from "../PatternImprovement.tsx";
import styles from "../PatternIntro.module.css";
import { patternImprovements } from "../patternImprovements.ts";
import { patternSources } from "../patternSources.ts";
import { TradeOffs } from "../TradeOffs.tsx";

export const coffeeShopQueryBusIntro: ReactNode = (
	<div className={styles.intro}>
		<h2 className={styles.heading}>Stage 5: Query Bus</h2>
		<IntroText vocabulary={queryVocabulary}>
			In the{" "}
			<Link className={styles.link} to="/journey/bus-middleware">
				previous stage
			</Link>
			, reads skipped the bus, so they were not logged. Now they have a bus of
			their own. See the{" "}
			<Link className={styles.link} to="/query-bus">
				Query Bus pattern
			</Link>{" "}
			on its own.
		</IntroText>
		<PatternImprovement
			vocabulary={queryVocabulary}
			improvement={patternImprovements.queryBus}
		/>
		<IntroText vocabulary={queryVocabulary}>
			GetOrderController and GetPickupScreenController now send a query. The
			query bus logs it, then GetOrderHandler or GetPickupScreenHandler reads
			the database.
		</IntroText>
		<IntroText vocabulary={queryVocabulary}>
			<strong>Note:</strong> both buses still use the same orders table. Reads
			and writes cannot be tuned or changed separately.
		</IntroText>
		<p className={styles.hint}>
			Try getting order-1. Compare its path with picking it up.
		</p>
		<TradeOffs
			vocabulary={queryVocabulary}
			gains={[
				"Every read is logged, and a cache could be added for all of them in one place.",
				"You can change where an answer comes from without touching its controller. Stage 7 will do exactly that.",
			]}
			losses={[
				"Every read needs a query and a handler, and even a simple one takes many more steps.",
				"There are now two buses to understand, each with its own middleware.",
			]}
			useWhen={[
				"You need to know who reads what, or you plan to separate reads from writes.",
			]}
			avoidWhen={[
				"Reading one row is all you do. Before this stage, the controllers did it in a single step.",
			]}
			sources={patternSources.queryBus}
		/>
	</div>
);
