import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import type { OrderId } from "../../domain/coffee-shop-transaction-script/Order.ts";
import styles from "./ClientFrame.module.css";
import { ClientFrame, type ClientNodeData } from "./ClientFrame.tsx";

interface OrderAction {
	readonly label: string;
	readonly run: (id: OrderId) => void;
}

export type OrderDeskNodeData = ClientNodeData & {
	orderIds: readonly OrderId[];
	actions: readonly OrderAction[];
};

type OrderDeskNodeType = Node<OrderDeskNodeData, "OrderDesk">;

export function OrderDeskNode({ id, data }: NodeProps<OrderDeskNodeType>) {
	const [orderId, setOrderId] = useState(data.orderIds[0]);

	return (
		<ClientFrame name={id} result={data.result}>
			<label className={styles.field}>
				Order
				<select
					className={styles.select}
					aria-label={`${id} order`}
					value={orderId}
					onChange={(event) => setOrderId(event.target.value)}
					disabled={data.disabled}
				>
					{data.orderIds.map((option) => (
						<option key={option}>{option}</option>
					))}
				</select>
			</label>
			<div className={styles.actions}>
				{data.actions.map((action) => (
					<button
						key={action.label}
						type="button"
						className={styles.button}
						onClick={() => action.run(orderId)}
						disabled={data.disabled}
					>
						{action.label}
					</button>
				))}
			</div>
		</ClientFrame>
	);
}
