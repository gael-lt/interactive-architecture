import type { PatternRecording } from "../../simulation/types.ts";
import { projectCoffeeShopScene } from "../coffee-shop-transaction-script/coffeeShopSceneState.ts";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type {
	ProjectionSceneState,
	ProjectionSnapshot,
	ReadModelRows,
} from "./types.ts";

export function projectProjectionScene(
	recording: PatternRecording<CoffeeShopEvent, ProjectionSnapshot>,
	cursor: number,
): ProjectionSceneState {
	const scene = projectCoffeeShopScene(recording, cursor);
	const { readModelRows } = recording.initialSnapshot;
	return {
		...scene,
		readModelRows: scene.history.reduce(applyEvent, readModelRows),
	};
}

function applyEvent(
	readModelRows: ReadModelRows,
	{ payload: fact }: CoffeeShopEvent,
): ReadModelRows {
	return fact.kind === "ReadModelChanged"
		? { ...readModelRows, [fact.tableName]: fact.rows }
		: readModelRows;
}
