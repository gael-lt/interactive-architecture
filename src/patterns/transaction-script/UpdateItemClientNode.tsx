import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import { ColorPicker } from "../../components/ColorPicker.tsx";
import { ShapePicker } from "../../components/ShapePicker.tsx";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { Shape } from "../../domain/shared/Shape.ts";
import styles from "./ClientFrame.module.css";
import { ClientFrame } from "./ClientFrame.tsx";
import { DEFAULT_ITEM_ID, ItemSelect } from "./ItemSelect.tsx";

export type UpdateItemClientNodeData = {
	onUpdate: (id: ItemId, shape: Shape, color: Color) => void;
	disabled: boolean;
};

type UpdateItemClientNodeType = Node<
	UpdateItemClientNodeData,
	"UpdateItemClient"
>;

export function UpdateItemClientNode({
	data,
}: NodeProps<UpdateItemClientNodeType>) {
	const [itemId, setItemId] = useState(DEFAULT_ITEM_ID);
	const [shape, setShape] = useState<Shape>("square");
	const [color, setColor] = useState<Color>("teal");

	return (
		<ClientFrame name="UpdateItemClient">
			<ItemSelect
				label="Update item"
				value={itemId}
				onChange={setItemId}
				disabled={data.disabled}
			/>
			<div className={styles.selectLabel}>
				Shape:
				<ShapePicker
					value={shape}
					onChange={setShape}
					disabled={data.disabled}
				/>
			</div>
			<div className={styles.selectLabel}>
				Color:
				<ColorPicker
					value={color}
					onChange={setColor}
					disabled={data.disabled}
				/>
			</div>
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onUpdate(itemId, shape, color)}
				disabled={data.disabled}
			>
				Update Shape & Color
			</button>
		</ClientFrame>
	);
}
