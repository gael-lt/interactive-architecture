import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import styles from "../transaction-script/ClientFrame.module.css";
import { ClientFrame } from "../transaction-script/ClientFrame.tsx";
import {
	DEFAULT_ITEM_ID,
	ItemSelect,
} from "../transaction-script/ItemSelect.tsx";

const NOW = "now";

export type ReadPastItemClientNodeData = {
	onRead: (id: ItemId, lastPosition?: number) => void;
	disabled: boolean;
	positions: readonly number[];
	result: string;
};

type ReadPastItemClientNodeType = Node<
	ReadPastItemClientNodeData,
	"ReadItemClient"
>;

export function ReadPastItemClientNode({
	id,
	data,
}: NodeProps<ReadPastItemClientNodeType>) {
	const [itemId, setItemId] = useState(DEFAULT_ITEM_ID);
	const [moment, setMoment] = useState(NOW);
	const lastPosition = moment === NOW ? undefined : Number(moment);

	return (
		<ClientFrame name={id}>
			<ItemSelect
				label="Read item"
				value={itemId}
				onChange={setItemId}
				disabled={data.disabled}
			/>
			<label className={styles.selectLabel}>
				As of:
				<select
					className={styles.select}
					aria-label="Read moment"
					value={moment}
					onChange={(event) => setMoment(event.target.value)}
					disabled={data.disabled}
				>
					<option value={NOW}>now</option>
					{data.positions.map((position) => (
						<option key={position} value={position}>
							event {position}
						</option>
					))}
				</select>
			</label>
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onRead(itemId, lastPosition)}
				disabled={data.disabled}
			>
				Get Item
			</button>
			<div className={styles.result}>
				<span className={styles.resultLabel}>Result:</span>
				<span className={styles.resultValue}>{data.result}</span>
			</div>
		</ClientFrame>
	);
}
