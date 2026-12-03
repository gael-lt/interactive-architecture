import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import styles from "./ControllerNode.module.css";

export type ControllerNodeData = {
	statusCheck?: string;
};

type ControllerNodeType = Node<ControllerNodeData, "Controller">;

export function ControllerNode({ id, data }: NodeProps<ControllerNodeType>) {
	return (
		<div className={styles.node}>
			<Handle type="target" position={Position.Left} />
			<span className={styles.typeLabel}>CONTROLLER</span>
			<span className={styles.name}>{id}</span>
			{data.statusCheck ? (
				<code className={styles.statusCheck}>{data.statusCheck}</code>
			) : null}
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
