import { describe, expect, it } from "vitest";
import type { DomainFact } from "../domain/shared/ObservedComponent.ts";
import type { SemanticEvent } from "../simulation/types.ts";
import {
	busMiddlewareActions,
	busMiddlewareDefinition,
} from "./bus-middleware/index.ts";
import { coffeeShopBusMiddlewareDefinition } from "./coffee-shop-bus-middleware/index.ts";
import { coffeeShopCommandBusDefinition } from "./coffee-shop-command-bus/index.ts";
import { coffeeShopDomainModelDefinition } from "./coffee-shop-domain-model/index.ts";
import { coffeeShopEventBusDefinition } from "./coffee-shop-event-bus/index.ts";
import { coffeeShopEventSourcingDefinition } from "./coffee-shop-event-sourcing/index.ts";
import { coffeeShopProjectionDefinition } from "./coffee-shop-projection/index.ts";
import { coffeeShopQueryBusDefinition } from "./coffee-shop-query-bus/index.ts";
import { coffeeShopRepositoryDefinition } from "./coffee-shop-repository/index.ts";
import {
	coffeeShopActions,
	coffeeShopDefinition,
} from "./coffee-shop-transaction-script/index.ts";
import {
	commandBusActions,
	commandBusDefinition,
} from "./command-bus/index.ts";
import {
	domainModelActions,
	domainModelDefinition,
} from "./domain-model/index.ts";
import { eventBusActions, eventBusDefinition } from "./event-bus/index.ts";
import {
	eventSourcingActions,
	eventSourcingDefinition,
} from "./event-sourcing/index.ts";
import { projectionActions, projectionDefinition } from "./projection/index.ts";
import { queryBusActions, queryBusDefinition } from "./query-bus/index.ts";
import { repositoryActions, repositoryDefinition } from "./repository/index.ts";
import {
	transactionScriptActions,
	transactionScriptDefinition,
} from "./transaction-script/index.ts";
import type {
	PatternAction,
	PatternDefinition,
	PatternEdgeDescriptor,
	PatternGraph,
	PatternSceneState,
} from "./types.ts";

interface Walkthrough {
	readonly edges: readonly PatternEdgeDescriptor[];
	readonly steps: readonly (readonly string[])[];
}

async function walkThrough<
	TGraph extends PatternGraph,
	TFact extends DomainFact,
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
>(
	definition: PatternDefinition<TGraph, TFact, TEvent, TSnapshot, TSceneState>,
	action: PatternAction<TGraph>,
): Promise<Walkthrough> {
	const facts: TFact[] = [];
	const graph = definition.createGraph((fact) => facts.push(fact));
	await action.execute(graph);
	const events = definition.adapt(facts, {
		actionId: "action-0",
		firstSequence: 0,
		startTime: 0,
	});
	return {
		edges: graph.edges,
		steps: events.map((event) => event.subjectIds),
	};
}

const coffeeShopStageActions = {
	"place order": coffeeShopActions.placeOrder("Alan", ["latte"]),
	"refused order": coffeeShopActions.placeOrder("Alan", []),
	"start preparing": coffeeShopActions.startPreparing("order-1"),
	"mark ready": coffeeShopActions.markReady("order-2"),
	"pick up": coffeeShopActions.pickUp("order-3"),
	"refused pick up": coffeeShopActions.pickUp("order-1"),
	"unknown order": coffeeShopActions.pickUp("unknown"),
	"get order": coffeeShopActions.getOrder("order-1"),
	"get pickup screen": coffeeShopActions.getPickupScreen(),
};

const walkthroughs: readonly (readonly [string, () => Promise<Walkthrough>])[] =
	[
		[
			"coffee shop: place order",
			() =>
				walkThrough(
					coffeeShopDefinition,
					coffeeShopActions.placeOrder("Alan", ["latte"]),
				),
		],
		[
			"coffee shop: refused order",
			() =>
				walkThrough(
					coffeeShopDefinition,
					coffeeShopActions.placeOrder("Alan", []),
				),
		],
		[
			"coffee shop: start preparing",
			() =>
				walkThrough(
					coffeeShopDefinition,
					coffeeShopActions.startPreparing("order-1"),
				),
		],
		[
			"coffee shop: mark ready",
			() =>
				walkThrough(
					coffeeShopDefinition,
					coffeeShopActions.markReady("order-2"),
				),
		],
		[
			"coffee shop: pick up",
			() =>
				walkThrough(coffeeShopDefinition, coffeeShopActions.pickUp("order-3")),
		],
		[
			"coffee shop: refused pick up",
			() =>
				walkThrough(coffeeShopDefinition, coffeeShopActions.pickUp("order-1")),
		],
		[
			"coffee shop: get order",
			() =>
				walkThrough(
					coffeeShopDefinition,
					coffeeShopActions.getOrder("order-1"),
				),
		],
		[
			"coffee shop: get pickup screen",
			() =>
				walkThrough(coffeeShopDefinition, coffeeShopActions.getPickupScreen()),
		],
		[
			"coffee shop domain model: place order",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.placeOrder("Alan", ["latte"]),
				),
		],
		[
			"coffee shop domain model: refused order",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.placeOrder("Alan", []),
				),
		],
		[
			"coffee shop domain model: start preparing",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.startPreparing("order-1"),
				),
		],
		[
			"coffee shop domain model: mark ready",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.markReady("order-2"),
				),
		],
		[
			"coffee shop domain model: pick up",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.pickUp("order-3"),
				),
		],
		[
			"coffee shop domain model: refused pick up",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.pickUp("order-1"),
				),
		],
		[
			"coffee shop domain model: unknown order",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.pickUp("unknown"),
				),
		],
		[
			"coffee shop domain model: get order",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.getOrder("order-1"),
				),
		],
		[
			"coffee shop domain model: get pickup screen",
			() =>
				walkThrough(
					coffeeShopDomainModelDefinition,
					coffeeShopActions.getPickupScreen(),
				),
		],
		...Object.entries(coffeeShopStageActions).map(
			([name, action]) =>
				[
					`coffee shop repository: ${name}`,
					() => walkThrough(coffeeShopRepositoryDefinition, action),
				] as const,
		),
		...Object.entries(coffeeShopStageActions).map(
			([name, action]) =>
				[
					`coffee shop command bus: ${name}`,
					() => walkThrough(coffeeShopCommandBusDefinition, action),
				] as const,
		),
		...Object.entries(coffeeShopStageActions).map(
			([name, action]) =>
				[
					`coffee shop bus middleware: ${name}`,
					() => walkThrough(coffeeShopBusMiddlewareDefinition, action),
				] as const,
		),
		...Object.entries({
			...coffeeShopStageActions,
			"get unknown order": coffeeShopActions.getOrder("unknown"),
		}).map(
			([name, action]) =>
				[
					`coffee shop query bus: ${name}`,
					() => walkThrough(coffeeShopQueryBusDefinition, action),
				] as const,
		),
		...Object.entries(coffeeShopStageActions).map(
			([name, action]) =>
				[
					`coffee shop event bus: ${name}`,
					() => walkThrough(coffeeShopEventBusDefinition, action),
				] as const,
		),
		...Object.entries({
			...coffeeShopStageActions,
			"get unknown order": coffeeShopActions.getOrder("unknown"),
		}).map(
			([name, action]) =>
				[
					`coffee shop projection: ${name}`,
					() => walkThrough(coffeeShopProjectionDefinition, action),
				] as const,
		),
		...Object.entries({
			...coffeeShopStageActions,
			"get unknown order": coffeeShopActions.getOrder("unknown"),
		}).map(
			([name, action]) =>
				[
					`coffee shop event sourcing: ${name}`,
					() => walkThrough(coffeeShopEventSourcingDefinition, action),
				] as const,
		),
		...Object.entries({
			"change color": eventSourcingActions.changeColor("item-1", "rose"),
			"read item": eventSourcingActions.readItem("item-1"),
			"read past item": eventSourcingActions.readItem("item-1", 1),
			"read item before creation": eventSourcingActions.readItem("item-2", 1),
		}).map(
			([name, action]) =>
				[
					`event sourcing: ${name}`,
					() => walkThrough(eventSourcingDefinition, action),
				] as const,
		),
		[
			"projection: change color",
			() =>
				walkThrough(
					projectionDefinition,
					projectionActions.changeColor("item-1", "rose"),
				),
		],
		[
			"projection: find items",
			() =>
				walkThrough(projectionDefinition, projectionActions.findItems("teal")),
		],
		...Object.entries(busMiddlewareActions).map(
			([name, action]) =>
				[
					`bus middleware: ${name}`,
					() => walkThrough(busMiddlewareDefinition, action),
				] as const,
		),
		[
			"repository: update",
			() =>
				walkThrough(
					repositoryDefinition,
					repositoryActions.updateItem({
						id: "item-1",
						shape: "star",
						color: "amber",
					}),
				),
		],
		[
			"repository: read",
			() =>
				walkThrough(repositoryDefinition, repositoryActions.readItem("item-1")),
		],
		[
			"repository: unknown item",
			() =>
				walkThrough(
					repositoryDefinition,
					repositoryActions.readItem("unknown"),
				),
		],
		[
			"domain model: shape",
			() =>
				walkThrough(
					domainModelDefinition,
					domainModelActions.changeShape("circle"),
				),
		],
		[
			"domain model: refused shape",
			() =>
				walkThrough(
					domainModelDefinition,
					domainModelActions.changeShape("star"),
				),
		],
		[
			"domain model: color",
			() =>
				walkThrough(
					domainModelDefinition,
					domainModelActions.changeColor("amber"),
				),
		],
		[
			"transaction script: update",
			() =>
				walkThrough(
					transactionScriptDefinition,
					transactionScriptActions.updateItem("item-1", "star", "amber"),
				),
		],
		[
			"transaction script: read",
			() =>
				walkThrough(
					transactionScriptDefinition,
					transactionScriptActions.readItem("item-1"),
				),
		],
		[
			"command bus: shape",
			() => walkThrough(commandBusDefinition, commandBusActions.changeShape),
		],
		[
			"command bus: color",
			() => walkThrough(commandBusDefinition, commandBusActions.changeColor),
		],
		[
			"event bus: shape",
			() => walkThrough(eventBusDefinition, eventBusActions.shapeHasChanged),
		],
		[
			"event bus: color",
			() => walkThrough(eventBusDefinition, eventBusActions.colorHasChanged),
		],
		[
			"query bus: color",
			() => walkThrough(queryBusDefinition, queryBusActions.getColor),
		],
		[
			"query bus: shape",
			() => walkThrough(queryBusDefinition, queryBusActions.getShape),
		],
	];

describe("explanation strategy", () => {
	it.each(walkthroughs)("%s", async (_, record) => {
		const { edges, steps } = await record();
		const isSource = (id: string) => edges.every((edge) => edge.target !== id);
		const isSink = (id: string) => edges.every((edge) => edge.source !== id);
		const isUpstream = (id: string, of: string) =>
			edges.some((edge) => edge.source === id && edge.target === of);
		const stepsOf = (id: string) => steps.filter(([speaker]) => speaker === id);
		const involvedIds = [...new Set(steps.flat())];

		const clientId = steps[0][0];
		expect(isSource(clientId)).toBe(true);
		expect(steps.at(-1)).toEqual([clientId]);

		for (const id of involvedIds.filter((id) => !isSource(id))) {
			const [, returnListener] = stepsOf(id).at(-1) ?? [];
			expect(isUpstream(returnListener, id)).toBe(true);
		}

		for (const id of involvedIds.filter((id) => !isSource(id) && !isSink(id))) {
			const ownSteps = stepsOf(id);
			expect(ownSteps[0]).toEqual([id]);
			expect(
				ownSteps.filter((step) => step.length === 1).length,
			).toBeGreaterThanOrEqual(2);
		}
	});
});
