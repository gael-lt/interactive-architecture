import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import { ColorPicker } from "../../components/ColorPicker.tsx";
import type { Color } from "../../domain/shared/Color.ts";
import styles from "../transaction-script/ClientFrame.module.css";
import { ClientFrame } from "../transaction-script/ClientFrame.tsx";

export type ChangeColorClientNodeData = {
	onChange: (color: Color) => void;
	disabled: boolean;
	answer: string | null;
};

type ChangeColorClientNodeType = Node<
	ChangeColorClientNodeData,
	"ChangeColorClient"
>;

export function ChangeColorClientNode({
	id,
	data,
}: NodeProps<ChangeColorClientNodeType>) {
	const [color, setColor] = useState<Color>("amber");

	return (
		<ClientFrame name={id}>
			<ColorPicker value={color} onChange={setColor} disabled={data.disabled} />
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onChange(color)}
				disabled={data.disabled}
			>
				Change color
			</button>
			{data.answer ? (
				<span className={styles.resultValue}>{data.answer}</span>
			) : null}
		</ClientFrame>
	);
}
