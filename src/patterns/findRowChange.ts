export interface IdentifiedRow {
	readonly id: string | number;
}

export type RowChange = "added" | "updated";

export function findRowChange(
	row: IdentifiedRow,
	previousRows: readonly IdentifiedRow[] | undefined,
): RowChange | undefined {
	if (!previousRows) {
		return undefined;
	}
	const previousRow = previousRows.find(({ id }) => id === row.id);
	if (!previousRow) {
		return "added";
	}
	return JSON.stringify(previousRow) === JSON.stringify(row)
		? undefined
		: "updated";
}
