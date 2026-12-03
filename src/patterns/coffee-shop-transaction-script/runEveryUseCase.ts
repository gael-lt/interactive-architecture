import type { CoffeeShopGraph } from "./types.ts";

export async function runEveryUseCase(graph: CoffeeShopGraph, id: string) {
	const { barista, database, orderCounter, pickupCounter, pickupScreen } =
		graph;
	const results = [
		await orderCounter.placeOrder("Margaret", ["latte"]),
		await orderCounter.placeOrder("Alan", []),
		await pickupCounter.pickUp(id),
		await barista.markReady(id),
		await barista.startPreparing(id),
		await barista.markReady(id),
		await pickupScreen.getPickupScreen(),
		await pickupCounter.pickUp(id),
		await pickupCounter.pickUp(id),
		await pickupCounter.getOrder(id),
	];
	return { results, orders: database.captureOrders() };
}
