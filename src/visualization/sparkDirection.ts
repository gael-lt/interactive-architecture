export type SparkDirection = "forward" | "reverse";

export interface EdgeEnds {
	readonly source: string;
	readonly target: string;
}

export function findSparkDirection(
	edge: EdgeEnds,
	subjectIds: readonly string[],
): SparkDirection | undefined {
	const [senderId] = subjectIds;
	if (senderId === undefined) return undefined;
	if (!subjectIds.includes(edge.source)) return undefined;
	if (!subjectIds.includes(edge.target)) return undefined;
	if (edge.source === senderId) return "forward";
	if (edge.target === senderId) return "reverse";
	return undefined;
}
