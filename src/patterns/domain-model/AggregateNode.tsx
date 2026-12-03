import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import styles from "./AggregateNode.module.css";

export type AggregateNodeData = {
	rule?: string;
	state?: string;
};

type AggregateNodeType = Node<AggregateNodeData, "Aggregate">;

export function AggregateNode({ id, data }: NodeProps<AggregateNodeType>) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>AGGREGATE</span>
			<span className={styles.name}>{id}</span>
			{data.state ? <span className={styles.state}>{data.state}</span> : null}
			{data.rule ? <code className={styles.rule}>{data.rule}</code> : null}
		</div>
	);
}
