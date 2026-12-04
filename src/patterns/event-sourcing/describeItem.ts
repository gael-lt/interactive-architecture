import type { Item } from "../../domain/repository/types.ts";

export const NO_RESULT = "No result";

export function describeItem(item: Item | undefined): string {
	return item ? `${item.shape} / ${item.color}` : "Not found";
}
