import type { Node, NodeProps } from "@xyflow/react";
import type { ItemEntity } from "../../domain/transaction-script/Database.ts";
import { DatabaseFrame } from "./DatabaseFrame.tsx";
import styles from "./DatabaseNode.module.css";

export type DatabaseNodeData = {
	items: readonly ItemEntity[];
};

type DatabaseNodeType = Node<DatabaseNodeData, "Database">;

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
							<tr key={item.id}>
								<td>{item.id}</td>
								<td>{item.shape}</td>
								<td className={styles[item.color]}>{item.color}</td>
							</tr>
						))}
					</tbody>
				</table>
			) : (
				<span className={styles.emptyLabel}>No items</span>
			)}
		</DatabaseFrame>
	);
}
