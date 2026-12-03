import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import { ShapePicker } from "../../components/ShapePicker.tsx";
import type { Shape } from "../../domain/shared/Shape.ts";
import styles from "../transaction-script/ClientFrame.module.css";
import { ClientFrame } from "../transaction-script/ClientFrame.tsx";

export type ChangeShapeClientNodeData = {
	onChange: (shape: Shape) => void;
	disabled: boolean;
	answer: string | null;
};

type ChangeShapeClientNodeType = Node<
	ChangeShapeClientNodeData,
	"ChangeShapeClient"
>;

export function ChangeShapeClientNode({
	id,
	data,
}: NodeProps<ChangeShapeClientNodeType>) {
	const [shape, setShape] = useState<Shape>("star");

	return (
		<ClientFrame name={id}>
			<ShapePicker value={shape} onChange={setShape} disabled={data.disabled} />
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onChange(shape)}
				disabled={data.disabled}
			>
				Change shape
			</button>
			{data.answer ? (
				<span className={styles.resultValue}>{data.answer}</span>
			) : null}
		</ClientFrame>
	);
}
