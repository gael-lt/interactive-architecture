import { Handle, type NodeProps, Position } from "@xyflow/react";
import styles from "./CommandHandlerNode.module.css";

export function CommandHandlerNode({ id }: NodeProps) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>HANDLER</span>
			<span className={styles.name}>{id}</span>
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
