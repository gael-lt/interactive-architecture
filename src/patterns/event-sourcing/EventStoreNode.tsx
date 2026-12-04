import type { Node, NodeProps } from "@xyflow/react";
import type { ItemEvent } from "../../domain/event-sourcing/types.ts";
import { DatabaseFrame } from "../transaction-script/DatabaseFrame.tsx";
import styles from "../transaction-script/DatabaseNode.module.css";
import { EventTable } from "./EventTable.tsx";

export type EventStoreNodeData = {
	events: readonly ItemEvent[];
};

type EventStoreNodeType = Node<EventStoreNodeData, "EventStore">;

export function EventStoreNode({ data }: NodeProps<EventStoreNodeType>) {
	return (
		<DatabaseFrame name="Events">
			<EventTable
				caption="Event store"
				className={styles.table}
				events={data.events}
			/>
		</DatabaseFrame>
	);
}
