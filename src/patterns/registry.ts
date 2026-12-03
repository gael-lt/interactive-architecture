import type { ComponentType } from "react";
import { CoffeeShopDiagram } from "./coffee-shop-transaction-script/CoffeeShopDiagram.tsx";
import { CommandBusPatternDiagram } from "./command-bus/CommandBusPatternDiagram.tsx";
import { EventBusPatternDiagram } from "./event-bus/EventBusPatternDiagram.tsx";
import { QueryBusPatternDiagram } from "./query-bus/QueryBusPatternDiagram.tsx";
import { TransactionScriptPatternDiagram } from "./transaction-script/TransactionScriptPatternDiagram.tsx";

export type PatternTrack = "journey" | "patterns";

export interface PatternRegistryEntry {
	readonly id:
		| "coffee-shop-transaction-script"
		| "transaction-script"
		| "command-bus"
		| "event-bus"
		| "query-bus";
	readonly track: PatternTrack;
	readonly path: string;
	readonly label: string;
	readonly title: string;
	readonly scene: ComponentType;
}

export const patternRegistry: readonly PatternRegistryEntry[] = [
	{
		id: "coffee-shop-transaction-script",
		track: "journey",
		path: "/journey/transaction-script",
		label: "0. Transaction Script",
		title: "Coffee Shop: Transaction Script",
		scene: CoffeeShopDiagram,
	},
	{
		id: "transaction-script",
		track: "patterns",
		path: "/transaction-script",
		label: "Transaction Script",
		title: "Transaction Script",
		scene: TransactionScriptPatternDiagram,
	},
	{
		id: "command-bus",
		track: "patterns",
		path: "/command-bus",
		label: "Command Bus",
		title: "Command Bus",
		scene: CommandBusPatternDiagram,
	},
	{
		id: "event-bus",
		track: "patterns",
		path: "/event-bus",
		label: "Event Bus",
		title: "Event Bus",
		scene: EventBusPatternDiagram,
	},
	{
		id: "query-bus",
		track: "patterns",
		path: "/query-bus",
		label: "Query Bus",
		title: "Query Bus",
		scene: QueryBusPatternDiagram,
	},
];

export const defaultPatternPath = "/command-bus";

export function findPatternByPath(
	pathname: string,
): PatternRegistryEntry | undefined {
	return patternRegistry.find((pattern) => pattern.path === pathname);
}
