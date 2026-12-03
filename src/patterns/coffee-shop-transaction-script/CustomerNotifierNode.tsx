import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import styles from "./CustomerNotifierNode.module.css";

export type CustomerNotifierNodeData = {
	lastNotification: string | null;
};

type CustomerNotifierNodeType = Node<
	CustomerNotifierNodeData,
	"CustomerNotifier"
>;

export function CustomerNotifierNode({
	data,
}: NodeProps<CustomerNotifierNodeType>) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>NOTIFIER</span>
			<span className={styles.name}>CustomerNotifier</span>
			<span className={styles.notification}>
				{data.lastNotification ?? "No notification"}
			</span>
		</div>
	);
}
