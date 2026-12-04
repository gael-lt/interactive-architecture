import { OrderEvent } from "./OrderEvent.ts";

export class OrderMarkedReady extends OrderEvent {
	public readonly type = "OrderMarkedReady";
}
