import { Handle, type NodeProps, Position } from "@xyflow/react";
import styles from "./SubscriberNode.module.css";

export function SubscriberNode({ id }: NodeProps) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>SUBSCRIBER</span>
			<span className={styles.name}>{id}</span>
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
