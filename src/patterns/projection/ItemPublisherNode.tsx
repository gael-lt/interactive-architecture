import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import { ColorPicker } from "../../components/ColorPicker.tsx";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import styles from "../transaction-script/ClientFrame.module.css";
import { ClientFrame } from "../transaction-script/ClientFrame.tsx";
import {
	DEFAULT_ITEM_ID,
	ItemSelect,
} from "../transaction-script/ItemSelect.tsx";

export type ItemPublisherNodeData = {
	onChange: (id: ItemId, color: Color) => void;
	disabled: boolean;
};

type ItemPublisherNodeType = Node<ItemPublisherNodeData, "ItemPublisher">;

export function ItemPublisherNode({
	id,
	data,
}: NodeProps<ItemPublisherNodeType>) {
	const [itemId, setItemId] = useState(DEFAULT_ITEM_ID);
	const [color, setColor] = useState<Color>("rose");

	return (
		<ClientFrame name={id}>
			<ItemSelect
				label="Changed item"
				value={itemId}
				onChange={setItemId}
				disabled={data.disabled}
			/>
			<ColorPicker value={color} onChange={setColor} disabled={data.disabled} />
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onChange(itemId, color)}
				disabled={data.disabled}
			>
				Change color
			</button>
		</ClientFrame>
	);
}
