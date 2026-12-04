import type { Node, NodeProps } from "@xyflow/react";
import type { ItemEntity } from "../../domain/transaction-script/Database.ts";
import { TableRow } from "../TableRow.tsx";
import type { WithPrevious } from "../types.ts";
import { DatabaseFrame } from "./DatabaseFrame.tsx";
import styles from "./DatabaseNode.module.css";

export type DatabaseNodeData = {
	items: readonly ItemEntity[];
};

type DatabaseNodeType = Node<WithPrevious<DatabaseNodeData>, "Database">;

export function DatabaseNode({ data }: NodeProps<DatabaseNodeType>) {
	return (
		<DatabaseFrame name="Database">
			{data.items.length > 0 ? (
				<table className={styles.table}>
					<thead>
						<tr>
							<th>ID</th>
							<th>Shape</th>
							<th>Color</th>
						</tr>
					</thead>
					<tbody>
						{data.items.map((item) => (
							<TableRow
								key={item.id}
								row={item}
								previousRows={data.previous?.items}
							>
								<td>{item.id}</td>
								<td>{item.shape}</td>
								<td className={styles[item.color]}>{item.color}</td>
							</TableRow>
						))}
					</tbody>
				</table>
			) : (
				<span className={styles.emptyLabel}>No items</span>
			)}
		</DatabaseFrame>
	);
}
