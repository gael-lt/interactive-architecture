import type { ComponentType } from "react";
import { BusMiddlewarePatternDiagram } from "./bus-middleware/BusMiddlewarePatternDiagram.tsx";
import { CoffeeShopBusMiddlewareDiagram } from "./coffee-shop-bus-middleware/CoffeeShopBusMiddlewareDiagram.tsx";
import { CoffeeShopCommandBusDiagram } from "./coffee-shop-command-bus/CoffeeShopCommandBusDiagram.tsx";
import { CoffeeShopDomainModelDiagram } from "./coffee-shop-domain-model/CoffeeShopDomainModelDiagram.tsx";
import { CoffeeShopEventBusDiagram } from "./coffee-shop-event-bus/CoffeeShopEventBusDiagram.tsx";
import { CoffeeShopEventSourcingDiagram } from "./coffee-shop-event-sourcing/CoffeeShopEventSourcingDiagram.tsx";
import { CoffeeShopProjectionDiagram } from "./coffee-shop-projection/CoffeeShopProjectionDiagram.tsx";
import { CoffeeShopQueryBusDiagram } from "./coffee-shop-query-bus/CoffeeShopQueryBusDiagram.tsx";
import { CoffeeShopRepositoryDiagram } from "./coffee-shop-repository/CoffeeShopRepositoryDiagram.tsx";
import { CoffeeShopDiagram } from "./coffee-shop-transaction-script/CoffeeShopDiagram.tsx";
import { CommandBusPatternDiagram } from "./command-bus/CommandBusPatternDiagram.tsx";
import { DomainModelPatternDiagram } from "./domain-model/DomainModelPatternDiagram.tsx";
import { EventBusPatternDiagram } from "./event-bus/EventBusPatternDiagram.tsx";
import { EventSourcingPatternDiagram } from "./event-sourcing/EventSourcingPatternDiagram.tsx";
import { patternImprovements } from "./patternImprovements.ts";
import { ProjectionPatternDiagram } from "./projection/ProjectionPatternDiagram.tsx";
import { QueryBusPatternDiagram } from "./query-bus/QueryBusPatternDiagram.tsx";
import { RepositoryPatternDiagram } from "./repository/RepositoryPatternDiagram.tsx";
import { TransactionScriptPatternDiagram } from "./transaction-script/TransactionScriptPatternDiagram.tsx";

export type PatternTrack = "journey" | "patterns";

export interface PatternRegistryEntry {
	readonly id:
		| "coffee-shop-transaction-script"
		| "coffee-shop-domain-model"
		| "coffee-shop-repository"
		| "coffee-shop-command-bus"
		| "coffee-shop-bus-middleware"
		| "coffee-shop-query-bus"
		| "coffee-shop-event-bus"
		| "coffee-shop-projection"
		| "coffee-shop-event-sourcing"
		| "transaction-script"
		| "domain-model"
		| "repository"
		| "command-bus"
		| "bus-middleware"
		| "query-bus"
		| "event-bus"
		| "projection"
		| "event-sourcing";
	readonly track: PatternTrack;
	readonly path: string;
	readonly label: string;
	readonly title: string;
	readonly summary: string;
	readonly scene: ComponentType;
}

export const patternRegistry: readonly PatternRegistryEntry[] = [
	{
		id: "coffee-shop-transaction-script",
		track: "journey",
		path: "/journey/transaction-script",
		label: "0. Transaction Script",
		title: "Coffee Shop: Transaction Script",
		summary: patternImprovements.transactionScript,
		scene: CoffeeShopDiagram,
	},
	{
		id: "coffee-shop-domain-model",
		track: "journey",
		path: "/journey/domain-model",
		label: "1. Domain Model",
		title: "Coffee Shop: Domain Model",
		summary: patternImprovements.domainModel,
		scene: CoffeeShopDomainModelDiagram,
	},
	{
		id: "coffee-shop-repository",
		track: "journey",
		path: "/journey/repository",
		label: "2. Repository",
		title: "Coffee Shop: Repository",
		summary: patternImprovements.repository,
		scene: CoffeeShopRepositoryDiagram,
	},
	{
		id: "coffee-shop-command-bus",
		track: "journey",
		path: "/journey/command-bus",
		label: "3. Command Bus",
		title: "Coffee Shop: Command Bus",
		summary: patternImprovements.commandBus,
		scene: CoffeeShopCommandBusDiagram,
	},
	{
		id: "coffee-shop-bus-middleware",
		track: "journey",
		path: "/journey/bus-middleware",
		label: "4. Bus Middleware",
		title: "Coffee Shop: Bus Middleware",
		summary: patternImprovements.busMiddleware,
		scene: CoffeeShopBusMiddlewareDiagram,
	},
	{
		id: "coffee-shop-query-bus",
		track: "journey",
		path: "/journey/query-bus",
		label: "5. Query Bus",
		title: "Coffee Shop: Query Bus",
		summary: patternImprovements.queryBus,
		scene: CoffeeShopQueryBusDiagram,
	},
	{
		id: "coffee-shop-event-bus",
		track: "journey",
		path: "/journey/event-bus",
		label: "6. Event Bus",
		title: "Coffee Shop: Event Bus",
		summary: patternImprovements.eventBus,
		scene: CoffeeShopEventBusDiagram,
	},
	{
		id: "coffee-shop-projection",
		track: "journey",
		path: "/journey/projection",
		label: "7. Projection and CQRS",
		title: "Coffee Shop: Projection and CQRS",
		summary: patternImprovements.projection,
		scene: CoffeeShopProjectionDiagram,
	},
	{
		id: "coffee-shop-event-sourcing",
		track: "journey",
		path: "/journey/event-sourcing",
		label: "8. Event Sourcing",
		title: "Coffee Shop: Event Sourcing",
		summary: patternImprovements.eventSourcing,
		scene: CoffeeShopEventSourcingDiagram,
	},
	{
		id: "transaction-script",
		track: "patterns",
		path: "/transaction-script",
		label: "Transaction Script",
		title: "Transaction Script",
		summary: "One procedure handles one request.",
		scene: TransactionScriptPatternDiagram,
	},
	{
		id: "domain-model",
		track: "patterns",
		path: "/domain-model",
		label: "Domain Model",
		title: "Domain Model",
		summary: "Objects protect their own business rules.",
		scene: DomainModelPatternDiagram,
	},
	{
		id: "repository",
		track: "patterns",
		path: "/repository",
		label: "Repository",
		title: "Repository",
		summary: "Stored objects look like a simple collection.",
		scene: RepositoryPatternDiagram,
	},
	{
		id: "command-bus",
		track: "patterns",
		path: "/command-bus",
		label: "Command Bus",
		title: "Command Bus",
		summary: "Each command goes to exactly one handler.",
		scene: CommandBusPatternDiagram,
	},
	{
		id: "bus-middleware",
		track: "patterns",
		path: "/bus-middleware",
		label: "Bus Middleware",
		title: "Bus Middleware",
		summary:
			"Every command goes through shared steps, before and after its handler.",
		scene: BusMiddlewarePatternDiagram,
	},
	{
		id: "query-bus",
		track: "patterns",
		path: "/query-bus",
		label: "Query Bus",
		title: "Query Bus",
		summary: "Each question gets one answer, through the bus.",
		scene: QueryBusPatternDiagram,
	},
	{
		id: "event-bus",
		track: "patterns",
		path: "/event-bus",
		label: "Event Bus",
		title: "Event Bus",
		summary: "Each event goes to every subscriber that wants it.",
		scene: EventBusPatternDiagram,
	},
	{
		id: "projection",
		track: "patterns",
		path: "/projection",
		label: "Read Model Projection",
		title: "Read Model Projection",
		summary: "Events keep a table ready to read.",
		scene: ProjectionPatternDiagram,
	},
	{
		id: "event-sourcing",
		track: "patterns",
		path: "/event-sourcing",
		label: "Event Sourcing",
		title: "Event Sourcing",
		summary: "The current state is rebuilt from stored events.",
		scene: EventSourcingPatternDiagram,
	},
];

export function findPatternsByTrack(
	track: PatternTrack,
): readonly PatternRegistryEntry[] {
	return patternRegistry.filter((pattern) => pattern.track === track);
}

export function findPatternByPath(
	pathname: string,
): PatternRegistryEntry | undefined {
	return patternRegistry.find((pattern) => pattern.path === pathname);
}

function getPatternSlug(pattern: PatternRegistryEntry): string | undefined {
	return pattern.path.split("/").at(-1);
}

export function findSamePatternInTrack(
	pattern: PatternRegistryEntry,
	track: PatternTrack,
): PatternRegistryEntry | undefined {
	const slug = getPatternSlug(pattern);
	return findPatternsByTrack(track).find(
		(candidate) => getPatternSlug(candidate) === slug,
	);
}
