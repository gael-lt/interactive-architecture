import type { Node, NodeProps } from "@xyflow/react";
import styles from "./ClientFrame.module.css";
import { ClientFrame, type ClientNodeData } from "./ClientFrame.tsx";

export type PickupScreenNodeData = ClientNodeData & {
	onRefresh: () => void;
};

type PickupScreenNodeType = Node<PickupScreenNodeData, "PickupScreen">;

export function PickupScreenNode({
	id,
	data,
}: NodeProps<PickupScreenNodeType>) {
	return (
		<ClientFrame name={id} result={data.result}>
			<button
				type="button"
				className={styles.button}
				onClick={data.onRefresh}
				disabled={data.disabled}
			>
				Get pickup screen
			</button>
		</ClientFrame>
	);
}
