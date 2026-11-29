import {
	BaseEdge,
	type Edge,
	type EdgeProps,
	getBezierPath,
} from "@xyflow/react";
import styles from "./SparkEdge.module.css";
import type { SparkDirection } from "./sparkDirection.ts";

export type SparkEdgeData = {
	readonly sparkDirection?: SparkDirection;
	readonly sparkKey?: string;
};

export type SparkEdgeType = Edge<SparkEdgeData, "spark">;

/** A bezier edge that, while a step sends a message along it, runs a spark. */
export function SparkEdge({
	id,
	sourceX,
	sourceY,
	targetX,
	targetY,
	sourcePosition,
	targetPosition,
	markerEnd,
	data,
}: EdgeProps<SparkEdgeType>) {
	const [path] = getBezierPath({
		sourceX,
		sourceY,
		targetX,
		targetY,
		sourcePosition,
		targetPosition,
	});

	return (
		<>
			<BaseEdge id={id} path={path} markerEnd={markerEnd} />
			{data?.sparkDirection ? (
				<path
					key={data.sparkKey}
					d={path}
					pathLength={1}
					className={styles.spark}
					data-direction={data.sparkDirection}
				/>
			) : null}
		</>
	);
}
