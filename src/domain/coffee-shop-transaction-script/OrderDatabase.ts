import { ObservedComponent } from "../shared/ObservedComponent.ts";
import {
	cloneOrder,
	type OrderId,
	type OrderRow,
	type OrderStatus,
} from "./Order.ts";
import type { CoffeeShopFact, CoffeeShopFactObserver } from "./types.ts";

export class OrderDatabase extends ObservedComponent<CoffeeShopFact> {
	private orders: Map<OrderId, OrderRow>;

	public constructor(
		seedOrders: readonly OrderRow[] = [],
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("OrderDatabase", observe);
		this.orders = indexOrders(seedOrders);
	}

	public nextOrderId(): OrderId {
		return `order-${this.orders.size + 1}`;
	}

	public findOrder(id: OrderId): Promise<OrderRow | undefined> {
		const storedOrder = this.orders.get(id);
		const order = storedOrder ? cloneOrder(storedOrder) : undefined;
		this.emit({ kind: "OrderRead", id, order });
		return Promise.resolve(order);
	}

	public findOrdersByStatus(status: OrderStatus): Promise<readonly OrderRow[]> {
		const orders = this.captureOrders().filter(
			(order) => order.status === status,
		);
		this.emit({ kind: "OrdersFound", status, orderCount: orders.length });
		return Promise.resolve(orders);
	}

	public saveOrder(order: OrderRow): Promise<void> {
		this.orders.set(order.id, cloneOrder(order));
		this.emit({ kind: "OrderSaved", order: cloneOrder(order) });
		return Promise.resolve();
	}

	public startTransaction(): Promise<readonly OrderRow[]> {
		this.emit({ kind: "TransactionStarted" });
		return Promise.resolve(this.captureOrders());
	}

	public commit(): Promise<void> {
		this.emit({ kind: "TransactionCommitted" });
		return Promise.resolve();
	}

	public rollBack(savepoint: readonly OrderRow[]): Promise<void> {
		this.orders = indexOrders(savepoint);
		this.emit({
			kind: "TransactionRolledBack",
			orders: this.captureOrders(),
		});
		return Promise.resolve();
	}

	public captureOrders(): readonly OrderRow[] {
		return Array.from(this.orders.values(), cloneOrder);
	}
}

function indexOrders(orders: readonly OrderRow[]): Map<OrderId, OrderRow> {
	return new Map(orders.map((order) => [order.id, cloneOrder(order)]));
}
