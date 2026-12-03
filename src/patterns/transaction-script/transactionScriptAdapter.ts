import type { TransactionScriptFact } from "../../domain/transaction-script/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import {
	type TransactionScriptEvent,
	transactionScriptComponentIds,
} from "./types.ts";

export const TRANSACTION_SCRIPT_STEP_DURATION = 500;

export function adaptTransactionScriptFacts(
	facts: readonly TransactionScriptFact[],
	context: RecordingContext,
): readonly TransactionScriptEvent[] {
	let previousEventId: string | undefined;

	return facts.map((fact, index) => {
		const sequence = context.firstSequence + index;
		const id = `${context.actionId}.${sequence}.${fact.kind}`;
		const event: TransactionScriptEvent = {
			id,
			sequence,
			time: context.startTime + index * TRANSACTION_SCRIPT_STEP_DURATION,
			duration: TRANSACTION_SCRIPT_STEP_DURATION,
			kind: fact.kind,
			subjectIds: getSubjectIds(fact),
			payload: cloneFact(fact),
			causedBy: previousEventId,
			explanationId: `transaction-script.${fact.kind}`,
		};
		previousEventId = id;
		return event;
	});
}

function getSubjectIds(fact: TransactionScriptFact): readonly string[] {
	switch (fact.kind) {
		case "UpdateRequested":
			return [
				transactionScriptComponentIds.updateClient,
				transactionScriptComponentIds.updateController,
			];
		case "UpdateStarted":
		case "UpdateValidated":
			return [transactionScriptComponentIds.updateController];
		case "SaveRequested":
			return [
				transactionScriptComponentIds.updateController,
				transactionScriptComponentIds.database,
			];
		case "ItemSaved":
			return [
				transactionScriptComponentIds.database,
				transactionScriptComponentIds.updateController,
			];
		case "UpdateReturned":
			return [
				transactionScriptComponentIds.updateController,
				transactionScriptComponentIds.updateClient,
			];
		case "UpdateCompleted":
			return [transactionScriptComponentIds.updateClient];
		case "ReadCompleted":
			return [transactionScriptComponentIds.readClient];
		case "ReadRequested":
			return [
				transactionScriptComponentIds.readClient,
				transactionScriptComponentIds.readController,
			];
		case "ReadStarted":
		case "ItemChecked":
			return [transactionScriptComponentIds.readController];
		case "ItemRequested":
			return [
				transactionScriptComponentIds.readController,
				transactionScriptComponentIds.database,
			];
		case "ItemRead":
			return [
				transactionScriptComponentIds.database,
				transactionScriptComponentIds.readController,
			];
		case "ReadReturned":
			return [
				transactionScriptComponentIds.readController,
				transactionScriptComponentIds.readClient,
			];
	}
}

function cloneFact(fact: TransactionScriptFact): TransactionScriptFact {
	switch (fact.kind) {
		case "ItemSaved":
			return { ...fact, item: { ...fact.item } };
		case "ItemRead":
		case "ReadCompleted":
			return { ...fact, item: fact.item ? { ...fact.item } : undefined };
		default:
			return { ...fact };
	}
}
