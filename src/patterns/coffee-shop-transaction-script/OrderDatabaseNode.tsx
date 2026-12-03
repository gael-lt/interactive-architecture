import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import type { OrderRow } from "../../domain/coffee-shop-transaction-script/Order.ts";
import styles from "./OrderDatabaseNode.module.css";

export type OrderDatabaseNodeData = {
	orders: readonly OrderRow[];
};

type OrderDatabaseNodeType = Node<OrderDatabaseNodeData, "OrderDatabase">;

export function OrderDatabaseNode({ data }: NodeProps<OrderDatabaseNodeType>) {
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
					<span className={styles.name}>Orders</span>
				</div>
			</div>
			<div className={styles.tableSection}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>ID</th>
							<th>Customer</th>
							<th>Drinks</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						{data.orders.map((order) => (
							<tr key={order.id}>
								<td>{order.id}</td>
								<td>{order.customerName}</td>
								<td>{order.drinks.join(", ")}</td>
								<td>{order.status}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
