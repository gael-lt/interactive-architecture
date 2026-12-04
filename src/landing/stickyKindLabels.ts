import type { StickyKind } from "./eventStormingLayout.ts";

export const stickyKindLabels: Readonly<Record<StickyKind, string>> = {
	event: "Event",
	command: "Command",
	person: "Person",
	aggregate: "Aggregate",
	policy: "Policy",
	externalSystem: "External system",
	readModel: "Read model",
};
