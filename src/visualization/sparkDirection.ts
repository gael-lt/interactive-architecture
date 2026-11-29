export type SparkDirection = "forward" | "reverse";

export interface EdgeEnds {
	readonly source: string;
	readonly target: string;
}

/**
 * Which way a step's message travels along an edge. The sender is the first
 * subject of the step; a message from the edge's target (a query result
 * returning to the bus, say) runs against the drawn direction. An edge the
 * step does not connect, or one between two receivers, carries no spark.
 */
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
