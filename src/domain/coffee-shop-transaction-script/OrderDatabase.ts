import { ObservedComponent } from "../shared/ObservedComponent.ts";
import {
	cloneOrder,
	type OrderId,
	type OrderRow,
	type OrderStatus,
} from "./Order.ts";
import type { CoffeeShopFact, CoffeeShopFactObserver } from "./types.ts";

export class OrderDatabase extends ObservedComponent<CoffeeShopFact> {
	private readonly orders: Map<OrderId, OrderRow>;

	public constructor(
		seedOrders: readonly OrderRow[] = [],
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("OrderDatabase", observe);
		this.orders = new Map(
			seedOrders.map((order) => [order.id, cloneOrder(order)]),
		);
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

	public captureOrders(): readonly OrderRow[] {
		return Array.from(this.orders.values(), cloneOrder);
	}
}
