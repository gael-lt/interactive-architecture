import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import type { ItemEntity } from "../../domain/transaction-script/Database.ts";
import styles from "./DatabaseNode.module.css";

export type DatabaseNodeData = {
	items: readonly ItemEntity[];
};

type DatabaseNodeType = Node<DatabaseNodeData, "Database">;

export function DatabaseNode({ data }: NodeProps<DatabaseNodeType>) {
	return (
		<div className={styles.node} data-node-shape="cylinder">
			<div className={styles.cylinderSection}>
				<Handle type="target" position={Position.Left} style={{ left: 4 }} />
				<svg
					className={styles.cylinder}
					viewBox="0 0 80 140"
					preserveAspectRatio="none"
					aria-hidden="true"
				>
					<path
						d="M 4 20 A 36 12 0 0 1 76 20 L 76 120 A 36 12 0 0 1 4 120 Z"
						fill="transparent"
						data-spotlight-fill
					/>
					<ellipse cx="40" cy="20" rx="36" ry="12" className={styles.cap} />
					<line x1="4" y1="20" x2="4" y2="120" className={styles.side} />
					<line x1="76" y1="20" x2="76" y2="120" className={styles.side} />
					<path d="M 4 120 A 36 12 0 0 0 76 120" className={styles.cap} />
				</svg>
				<div className={styles.label}>
					<span className={styles.typeLabel}>DATABASE</span>
					<span className={styles.name}>Database</span>
				</div>
			</div>
			<div className={styles.tableSection}>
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
			</div>
		</div>
	);
}
