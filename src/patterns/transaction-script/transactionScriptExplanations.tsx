import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import {
	type TransactionScriptEvent,
	transactionScriptComponentIds,
} from "./types.ts";

export function getTransactionScriptExplanation(
	event: TransactionScriptEvent,
): PatternExplanation {
	const fact = event.payload;

	switch (fact.kind) {
		case "UpdateRequested":
			return {
				anchorId: transactionScriptComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.transactionClient}>Client</span>{" "}
						starts an{" "}
						<span className={patternsStyles.transactionClient}>update</span>{" "}
						transaction.
					</>
				),
				detailed: (
					<p>
						The <span className={patternsStyles.transactionClient}>client</span>{" "}
						initiates an update request for <strong>{fact.id}</strong>. It will
						be handled by a Transaction Script that manages the entire use case.
					</p>
				),
				summary: `Client requested an update for ${fact.id}.`,
			};
		case "UpdateStarted":
			return {
				anchorId: transactionScriptComponentIds.updateController,
				tooltip: (
					<>
						The{" "}
						<span className={patternsStyles.controller}>
							UpdateItemController
						</span>{" "}
						starts the update transaction.
					</>
				),
				detailed: (
					<p>
						The{" "}
						<span className={patternsStyles.controller}>
							UpdateItemController
						</span>{" "}
						receives a request to update an item. This is a Transaction Script:
						a single procedure that handles the entire use case from start to
						finish.
					</p>
				),
				summary: `UpdateItemController started the update for ${fact.id}.`,
			};
		case "UpdateValidated":
			return {
				anchorId: transactionScriptComponentIds.updateController,
				tooltip: (
					<>
						The{" "}
						<span className={patternsStyles.controller}>
							UpdateItemController
						</span>{" "}
						validates the inputs.
					</>
				),
				detailed: (
					<p>
						Before persisting, the script validates that{" "}
						<span className={patternsStyles.controller}>{fact.shape}</span> is a
						supported shape and{" "}
						<span className={patternsStyles.controller}>{fact.color}</span> is a
						supported color. In a real system, this might also check business
						rules, perform calculations, or call other services.
					</p>
				),
				summary: `Validated shape ${fact.shape} and color ${fact.color}.`,
			};
		case "ItemSaved":
			return {
				anchorId: transactionScriptComponentIds.database,
				tooltip: (
					<>
						The <span className={patternsStyles.database}>Database</span> saves{" "}
						<span className={patternsStyles.database}>{fact.item.id}</span>.
					</>
				),
				detailed: (
					<p>
						The <span className={patternsStyles.database}>Database</span>{" "}
						persists the item{" "}
						<span className={patternsStyles.database}>{fact.item.id}</span> with
						shape{" "}
						<span className={patternsStyles.database}>{fact.item.shape}</span>{" "}
						and color{" "}
						<span className={patternsStyles.database}>{fact.item.color}</span>.
					</p>
				),
				summary: `Database saved ${fact.item.id} as ${fact.item.shape} / ${fact.item.color}.`,
			};
		case "UpdateCompleted":
			return {
				anchorId: transactionScriptComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.transactionClient}>Client</span>{" "}
						update is{" "}
						<span className={patternsStyles.transactionClient}>complete</span>.
					</>
				),
				detailed: (
					<p>
						The <span className={patternsStyles.transactionClient}>client</span>{" "}
						has received confirmation that the update for{" "}
						<strong>{fact.id}</strong> completed successfully.
					</p>
				),
				summary: `Update completed for ${fact.id}.`,
			};
		case "ReadRequested":
			return {
				anchorId: transactionScriptComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.transactionClient}>Client</span>{" "}
						requests an item{" "}
						<span className={patternsStyles.transactionClient}>read</span>.
					</>
				),
				detailed: (
					<p>
						The <span className={patternsStyles.transactionClient}>client</span>{" "}
						initiates a read request for <strong>{fact.id}</strong>. A different
						Transaction Script will handle this use case.
					</p>
				),
				summary: `Client requested ${fact.id}.`,
			};
		case "ReadStarted":
			return {
				anchorId: transactionScriptComponentIds.readController,
				tooltip: (
					<>
						The{" "}
						<span className={patternsStyles.controller}>
							ReadItemController
						</span>{" "}
						starts the read transaction.
					</>
				),
				detailed: (
					<p>
						The{" "}
						<span className={patternsStyles.controller}>
							ReadItemController
						</span>{" "}
						receives a request to read an item. Like the update script, this is
						a standalone Transaction Script that handles a single use case.
					</p>
				),
				summary: `ReadItemController started reading ${fact.id}.`,
			};
		case "ItemRead":
			return {
				anchorId: transactionScriptComponentIds.database,
				tooltip: (
					<>
						The <span className={patternsStyles.database}>Database</span>{" "}
						retrieves <span className={patternsStyles.database}>{fact.id}</span>
						.
					</>
				),
				detailed: (
					<p>
						The <span className={patternsStyles.database}>Database</span> looks
						up <strong>{fact.id}</strong> by its identifier and returns the row
						as it exists at this point in the recording.
					</p>
				),
				summary: fact.item
					? `Database read ${fact.id} as ${fact.item.shape} / ${fact.item.color}.`
					: `Database found no row for ${fact.id}.`,
			};
		case "ReadCompleted":
			return {
				anchorId: transactionScriptComponentIds.client,
				tooltip: fact.item ? (
					<>
						The <span className={patternsStyles.transactionClient}>Client</span>{" "}
						received the item.
					</>
				) : (
					<>
						The <span className={patternsStyles.transactionClient}>Client</span>{" "}
						received no item.
					</>
				),
				detailed: fact.item ? (
					<p>
						The <span className={patternsStyles.transactionClient}>client</span>{" "}
						received <strong>{fact.id}</strong> from the read transaction
						script:{" "}
						<strong>
							{fact.item.shape} / {fact.item.color}
						</strong>
						.
					</p>
				) : (
					<p>
						The item <strong>{fact.id}</strong> was not found in the database.
					</p>
				),
				summary: fact.item
					? `Client received ${fact.id} as ${fact.item.shape} / ${fact.item.color}.`
					: `Client received no item for ${fact.id}.`,
			};
	}
}
