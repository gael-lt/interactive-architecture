import type { PatternComponentSize } from "../patterns/types.ts";

export const BELOW_HANDLE_ID = "below";

const ROW_DISTANCE = 90;
const ROW_GAP = 20;

export type ComponentAnchors = ReadonlyMap<string, string>;

export interface Position {
	readonly x: number;
	readonly y: number;
}

export function measureWithRow(
	anchor: PatternComponentSize,
	row: readonly PatternComponentSize[],
): PatternComponentSize {
	if (row.length === 0) {
		return anchor;
	}
	return {
		width: Math.max(anchor.width, measureRowWidth(row)),
		height:
			anchor.height +
			ROW_DISTANCE +
			Math.max(...row.map((size) => size.height)),
	};
}

export function placeAnchor(
	origin: Position,
	anchor: PatternComponentSize,
	row: readonly PatternComponentSize[],
): Position {
	const { width } = measureWithRow(anchor, row);
	return { x: origin.x + (width - anchor.width) / 2, y: origin.y };
}

export function placeInRow(
	origin: Position,
	anchor: PatternComponentSize,
	row: readonly PatternComponentSize[],
	index: number,
): Position {
	const { width } = measureWithRow(anchor, row);
	const rowStart = origin.x + (width - measureRowWidth(row)) / 2;
	const offset = row
		.slice(0, index)
		.reduce((total, size) => total + size.width + ROW_GAP, 0);
	return {
		x: rowStart + offset,
		y: origin.y + anchor.height + ROW_DISTANCE,
	};
}

function measureRowWidth(row: readonly PatternComponentSize[]): number {
	return row.reduce((total, size) => total + size.width + ROW_GAP, -ROW_GAP);
}
