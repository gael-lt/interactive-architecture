import type { Node, NodeProps } from "@xyflow/react";
import { useState } from "react";
import {
	type CustomerName,
	DRINKS,
	type Drink,
} from "../../domain/coffee-shop-transaction-script/Order.ts";
import styles from "./ClientFrame.module.css";
import { ClientFrame, type ClientNodeData } from "./ClientFrame.tsx";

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
			<fieldset
				className={styles.drinks}
				aria-label="Drinks"
				disabled={data.disabled}
			>
				{DRINKS.map((drink) => (
					<label key={drink} className={styles.drink}>
						<input
							type="checkbox"
							checked={drinks.includes(drink)}
							onChange={() => setDrinks(toggleDrink(drinks, drink))}
						/>
						{drink}
					</label>
				))}
			</fieldset>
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

function toggleDrink(
	drinks: readonly Drink[],
	toggledDrink: Drink,
): readonly Drink[] {
	return DRINKS.filter(
		(drink) => drinks.includes(drink) !== (drink === toggledDrink),
	);
}
