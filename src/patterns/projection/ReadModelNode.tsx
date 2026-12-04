import type { Node, NodeProps } from "@xyflow/react";
import { TableRow } from "../TableRow.tsx";
import { DatabaseFrame } from "../transaction-script/DatabaseFrame.tsx";
import styles from "../transaction-script/DatabaseNode.module.css";
import type { WithPrevious } from "../types.ts";

interface ReadModelNodeRow {
	readonly id: string;
	readonly value: string;
}

export type ReadModelNodeData = {
	rows: readonly ReadModelNodeRow[];
};

type ReadModelNodeType = Node<WithPrevious<ReadModelNodeData>, "ReadModel">;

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
						<TableRow key={row.id} row={row} previousRows={data.previous?.rows}>
							<td>{row.id}</td>
							<td>{row.value}</td>
						</TableRow>
					))}
				</tbody>
			</table>
		</DatabaseFrame>
	);
}
