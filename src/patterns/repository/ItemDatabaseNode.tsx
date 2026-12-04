import type { Node, NodeProps } from "@xyflow/react";
import type { ItemRow } from "../../domain/repository/types.ts";
import { TableRow } from "../TableRow.tsx";
import { DatabaseFrame } from "../transaction-script/DatabaseFrame.tsx";
import styles from "../transaction-script/DatabaseNode.module.css";
import type { WithPrevious } from "../types.ts";

export type ItemDatabaseNodeData = {
	rows: readonly ItemRow[];
};

type ItemDatabaseNodeType = Node<
	WithPrevious<ItemDatabaseNodeData>,
	"ItemDatabase"
>;

export function ItemDatabaseNode({ data }: NodeProps<ItemDatabaseNodeType>) {
	return (
		<DatabaseFrame name="Items">
			<table className={styles.table}>
				<thead>
					<tr>
						<th>ID</th>
						<th>Look</th>
					</tr>
				</thead>
				<tbody>
					{data.rows.map((row) => (
						<TableRow key={row.id} row={row} previousRows={data.previous?.rows}>
							<td>{row.id}</td>
							<td>{row.look}</td>
						</TableRow>
					))}
				</tbody>
			</table>
		</DatabaseFrame>
	);
}
