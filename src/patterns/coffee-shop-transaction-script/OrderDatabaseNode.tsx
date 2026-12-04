import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import type { OrderEvent } from "../../domain/coffee-shop-event-bus/OrderEvent.ts";
import type { ReadModelRow } from "../../domain/coffee-shop-projection/ReadModelRow.ts";
import type { OrderRow } from "../../domain/coffee-shop-transaction-script/Order.ts";
import { EventTable } from "../event-sourcing/EventTable.tsx";
import { TableRow } from "../TableRow.tsx";
import type { WithPrevious } from "../types.ts";
import styles from "./OrderDatabaseNode.module.css";

export interface ReadModelTableData {
	readonly name: string;
	readonly valueLabel: string;
	readonly rows: readonly ReadModelRow[];
}

export type OrderDatabaseNodeData = {
	orders: readonly OrderRow[];
	events?: readonly OrderEvent[];
	readModels?: readonly ReadModelTableData[];
};

type OrderDatabaseNodeType = Node<
	WithPrevious<OrderDatabaseNodeData>,
	"OrderDatabase"
>;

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
				{data.events ? (
					<EventTable
						caption="Write model: events"
						className={styles.table}
						events={data.events}
						previousEvents={data.previous?.events}
					/>
				) : (
					<OrderTable
						orders={data.orders}
						previousOrders={data.previous?.orders}
						caption={data.readModels ? "Write model: orders" : null}
					/>
				)}
				{data.readModels?.map((readModel) => (
					<ReadModelTable
						key={readModel.name}
						{...readModel}
						previousRows={findReadModelRows(data.previous, readModel.name)}
					/>
				))}
			</div>
		</div>
	);
}

function findReadModelRows(
	data: OrderDatabaseNodeData | undefined,
	name: string,
): readonly ReadModelRow[] | undefined {
	return data?.readModels?.find((readModel) => readModel.name === name)?.rows;
}

interface OrderTableProps {
	readonly orders: readonly OrderRow[];
	readonly previousOrders: readonly OrderRow[] | undefined;
	readonly caption: string | null;
}

function OrderTable({ orders, previousOrders, caption }: OrderTableProps) {
	return (
		<table className={styles.table}>
			{caption ? <caption>{caption}</caption> : null}
			<thead>
				<tr>
					<th>ID</th>
					<th>Customer</th>
					<th>Drinks</th>
					<th>Status</th>
				</tr>
			</thead>
			<tbody>
				{orders.map((order) => (
					<TableRow key={order.id} row={order} previousRows={previousOrders}>
						<td>{order.id}</td>
						<td>{order.customerName}</td>
						<td>{order.drinks.join(", ")}</td>
						<td>{order.status}</td>
					</TableRow>
				))}
			</tbody>
		</table>
	);
}

interface ReadModelTableProps extends ReadModelTableData {
	readonly previousRows: readonly ReadModelRow[] | undefined;
}

function ReadModelTable({
	name,
	valueLabel,
	rows,
	previousRows,
}: ReadModelTableProps) {
	return (
		<table className={styles.table}>
			<caption>Read model: {name}</caption>
			<thead>
				<tr>
					<th>ID</th>
					<th>{valueLabel}</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((row) => (
					<TableRow key={row.id} row={row} previousRows={previousRows}>
						<td>{row.id}</td>
						<td>{row.value}</td>
					</TableRow>
				))}
			</tbody>
		</table>
	);
}
