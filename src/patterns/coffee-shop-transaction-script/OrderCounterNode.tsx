import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import type {
	CustomerName,
	Drink,
} from "../../domain/coffee-shop-transaction-script/Order.ts";
import styles from "./ClientFrame.module.css";
import { ClientFrame, type ClientNodeData } from "./ClientFrame.tsx";
import { DrinkPicker } from "./DrinkPicker.tsx";

export type OrderCounterNodeData = ClientNodeData & {
	onPlaceOrder: (customerName: CustomerName, drinks: readonly Drink[]) => void;
};

type OrderCounterNodeType = Node<OrderCounterNodeData, "OrderCounter">;

const CUSTOMER_NAMES: readonly CustomerName[] = ["Margaret", "Alan", "Barbara"];

export function OrderCounterNode({
	id,
	data,
}: NodeProps<OrderCounterNodeType>) {
	const [customerName, setCustomerName] = useState(CUSTOMER_NAMES[0]);
	const [drinks, setDrinks] = useState<readonly Drink[]>(["latte"]);

	return (
		<ClientFrame name={id} result={data.result}>
			<label className={styles.field}>
				Customer
				<select
					className={styles.select}
					value={customerName}
					onChange={(event) => setCustomerName(event.target.value)}
					disabled={data.disabled}
				>
					{CUSTOMER_NAMES.map((name) => (
						<option key={name}>{name}</option>
					))}
				</select>
			</label>
			<DrinkPicker
				selectedDrinks={drinks}
				onChange={setDrinks}
				disabled={data.disabled}
			/>
			<button
				type="button"
				className={styles.button}
				onClick={() => data.onPlaceOrder(customerName, drinks)}
				disabled={data.disabled}
			>
				Place order
			</button>
		</ClientFrame>
	);
}
