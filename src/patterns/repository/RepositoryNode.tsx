import { Handle, type NodeProps, Position } from "@xyflow/react";
import styles from "./RepositoryNode.module.css";

export function RepositoryNode({ id }: NodeProps) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>REPOSITORY</span>
			<span className={styles.name}>{id}</span>
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
