import { Handle, type NodeProps, Position } from "@xyflow/react";
import styles from "./ProjectionNode.module.css";

export function ProjectionNode({ id }: NodeProps) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>PROJECTION</span>
			<span className={styles.name}>{id}</span>
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
