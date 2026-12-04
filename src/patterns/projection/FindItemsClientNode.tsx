import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import { ColorPicker } from "../../components/ColorPicker.tsx";
import type { Color } from "../../domain/shared/Color.ts";
import styles from "../transaction-script/ClientFrame.module.css";
import { ClientFrame } from "../transaction-script/ClientFrame.tsx";

export type FindItemsClientNodeData = {
	onFind: (color: Color) => void;
	disabled: boolean;
	result: string;
};

type FindItemsClientNodeType = Node<FindItemsClientNodeData, "FindItemsClient">;

export function FindItemsClientNode({
	id,
	data,
}: NodeProps<FindItemsClientNodeType>) {
	const [color, setColor] = useState<Color>("rose");

	return (
		<ClientFrame name={id}>
			<ColorPicker value={color} onChange={setColor} disabled={data.disabled} />
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onFind(color)}
				disabled={data.disabled}
			>
				Find items
			</button>
			<div className={styles.result}>
				<span className={styles.resultLabel}>Result:</span>
				<span className={styles.resultValue}>{data.result}</span>
			</div>
		</ClientFrame>
	);
}
