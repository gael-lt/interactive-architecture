import type { Node, NodeProps } from "@xyflow/react";
import { DatabaseFrame } from "../transaction-script/DatabaseFrame.tsx";
import styles from "../transaction-script/DatabaseNode.module.css";

interface ReadModelNodeRow {
	readonly id: string;
	readonly value: string;
}

export type ReadModelNodeData = {
	rows: readonly ReadModelNodeRow[];
};

type ReadModelNodeType = Node<ReadModelNodeData, "ReadModel">;

export function ReadModelNode({ data }: NodeProps<ReadModelNodeType>) {
	return (
		<DatabaseFrame name="Items">
			<table className={styles.table}>
				<caption>Read model: items_by_color</caption>
				<thead>
					<tr>
						<th>Color</th>
						<th>Items</th>
					</tr>
				</thead>
				<tbody>
					{data.rows.map((row) => (
						<tr key={row.id}>
							<td>{row.id}</td>
							<td>{row.value}</td>
						</tr>
					))}
				</tbody>
			</table>
		</DatabaseFrame>
	);
}
