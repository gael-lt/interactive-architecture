import type { Edge, Node } from "@xyflow/react";
import type { Reaction, UseCase } from "./coffeeShopUseCases.ts";

export type StickyKind =
	| "event"
	| "command"
	| "person"
	| "aggregate"
	| "policy"
	| "readModel"
	| "externalSystem";

export type StickyNoteData = {
	readonly kind: StickyKind;
	readonly text: string;
	readonly rule?: string;
};

export type StickyNoteNode = Node<StickyNoteData, "sticky">;

const BOARD_MARGIN = 16;
const ROW_HEIGHT = 108;
const NOTE_SIZE = { width: 108, height: 92 };
const POLICY_SIZE = { width: 120, height: 92 };
const LABEL_SIZE = { width: 114, height: 26 };
const LABEL_SPACING = 33;

const COLUMNS = {
	person: BOARD_MARGIN,
	command: 140,
	aggregate: 252,
	event: 364,
	policy: 504,
	reactionCommand: 656,
	externalSystem: 768,
	reactionEvent: 880,
};

interface Placement {
	readonly id: string;
	readonly x: number;
	readonly y: number;
	readonly size: { readonly width: number; readonly height: number };
}

function createNote(
	{ id, x, y, size }: Placement,
	data: StickyNoteData,
): StickyNoteNode {
	return { id, type: "sticky", position: { x, y }, ...size, data };
}

function layOutReaction(reaction: Reaction, y: number): StickyNoteNode[] {
	const { policy, command, externalSystem, event } = reaction;
	return [
		createNote(
			{ id: policy, x: COLUMNS.policy, y, size: POLICY_SIZE },
			{ kind: "policy", text: policy },
		),
		createNote(
			{ id: command, x: COLUMNS.reactionCommand, y, size: NOTE_SIZE },
			{ kind: "command", text: command },
		),
		createNote(
			{ id: externalSystem, x: COLUMNS.externalSystem, y, size: NOTE_SIZE },
			{ kind: "externalSystem", text: externalSystem },
		),
		createNote(
			{ id: event, x: COLUMNS.reactionEvent, y, size: NOTE_SIZE },
			{ kind: "event", text: event },
		),
	];
}

function layOutUseCase(useCase: UseCase, row: number): StickyNoteNode[] {
	const { person, readModels, command, aggregate, rule, event, reaction } =
		useCase;
	const y = BOARD_MARGIN + row * ROW_HEIGHT;
	return [
		createNote(
			{
				id: `${person}: ${command}`,
				x: COLUMNS.person,
				y,
				size: LABEL_SIZE,
			},
			{ kind: "person", text: person },
		),
		...readModels.map((readModel, index) =>
			createNote(
				{
					id: `${readModel}: ${command}`,
					x: COLUMNS.person,
					y: y + (index + 1) * LABEL_SPACING,
					size: LABEL_SIZE,
				},
				{ kind: "readModel", text: readModel },
			),
		),
		createNote(
			{ id: command, x: COLUMNS.command, y, size: NOTE_SIZE },
			{ kind: "command", text: command },
		),
		createNote(
			{
				id: `${aggregate}: ${command}`,
				x: COLUMNS.aggregate,
				y,
				size: NOTE_SIZE,
			},
			{ kind: "aggregate", text: aggregate, rule },
		),
		createNote(
			{ id: event, x: COLUMNS.event, y, size: NOTE_SIZE },
			{ kind: "event", text: event },
		),
		...(reaction ? layOutReaction(reaction, y) : []),
	];
}

function connect(source: string, target: string): Edge {
	return { id: `${source} to ${target}`, source, target };
}

export function layOutEventStorming(
	useCases: readonly UseCase[],
): StickyNoteNode[] {
	return useCases.flatMap(layOutUseCase);
}

export function connectReactions(useCases: readonly UseCase[]): Edge[] {
	return useCases.flatMap(({ event, reaction }) =>
		reaction
			? [
					connect(event, reaction.policy),
					connect(reaction.policy, reaction.command),
				]
			: [],
	);
}
