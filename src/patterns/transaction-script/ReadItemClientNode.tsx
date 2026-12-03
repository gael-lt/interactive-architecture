import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import styles from "./ClientFrame.module.css";
import { ClientFrame } from "./ClientFrame.tsx";
import { DEFAULT_ITEM_ID, ItemSelect } from "./ItemSelect.tsx";
import type { TransactionScriptResult } from "./types.ts";

export type ReadItemClientNodeData = {
	onRead: (id: ItemId) => void;
	disabled: boolean;
	lastResult: TransactionScriptResult | null;
};

type ReadItemClientNodeType = Node<ReadItemClientNodeData, "ReadItemClient">;

export function ReadItemClientNode({
	data,
}: NodeProps<ReadItemClientNodeType>) {
	const [itemId, setItemId] = useState(DEFAULT_ITEM_ID);

	return (
		<ClientFrame name="ReadItemClient">
			<ItemSelect
				label="Read item"
				value={itemId}
				onChange={setItemId}
				disabled={data.disabled}
			/>
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onRead(itemId)}
				disabled={data.disabled}
			>
				Get Item
			</button>
			<div className={styles.result}>
				<span className={styles.resultLabel}>Result:</span>
				<span className={styles.resultValue}>
					{formatResult(data.lastResult)}
				</span>
			</div>
		</ClientFrame>
	);
}

function formatResult(result: TransactionScriptResult | null): string {
	if (!result) {
		return "No result";
	}
	if (result.status === "not-found") {
		return "Not found";
	}
	return `${result.item.shape} / ${result.item.color}`;
}
