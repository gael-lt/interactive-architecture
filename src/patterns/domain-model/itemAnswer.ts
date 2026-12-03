import type { ItemAnswer, ItemState } from "../../domain/domain-model/types.ts";

export function describeItem({ shape, color }: ItemState): string {
	return `${shape} / ${color}`;
}

export function describeAnswer(answer: ItemAnswer): string {
	if (!answer.accepted) {
		return `Rejected: ${answer.reason}`;
	}
	return `Accepted: ${describeItem(answer.item)}`;
}
