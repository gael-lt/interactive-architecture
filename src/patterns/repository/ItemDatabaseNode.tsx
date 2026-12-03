import type { Node, NodeProps } from "@xyflow/react";
import type { ItemRow } from "../../domain/repository/types.ts";
import { DatabaseFrame } from "../transaction-script/DatabaseFrame.tsx";
import styles from "../transaction-script/DatabaseNode.module.css";

export type ItemDatabaseNodeData = {
	rows: readonly ItemRow[];
};

type ItemDatabaseNodeType = Node<ItemDatabaseNodeData, "ItemDatabase">;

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
						<tr key={row.id}>
							<td>{row.id}</td>
							<td>{row.look}</td>
						</tr>
					))}
				</tbody>
			</table>
		</DatabaseFrame>
	);
}
