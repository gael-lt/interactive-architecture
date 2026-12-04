import type { ReadModelRow } from "../../domain/coffee-shop-projection/ReadModelRow.ts";
import type { ReadModelTable } from "../../domain/coffee-shop-projection/ReadModelTable.ts";
import type {
	CoffeeShopGraph,
	CoffeeShopSceneState,
	CoffeeShopSnapshot,
} from "../coffee-shop-transaction-script/types.ts";

export const readModelNames = {
	orderStatus: "order_status",
	pickupScreen: "pickup_screen",
} as const;

export interface ProjectionGraph extends CoffeeShopGraph {
	readonly readModels: readonly ReadModelTable[];
}

export type ReadModelRows = Readonly<
	Record<string, readonly ReadModelRow[] | undefined>
>;

export interface ProjectionSnapshot extends CoffeeShopSnapshot {
	readonly readModelRows: ReadModelRows;
}

export type ProjectionSceneState = CoffeeShopSceneState & ProjectionSnapshot;
