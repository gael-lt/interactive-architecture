import { OrderEvent } from "./OrderEvent.ts";

export class OrderPickedUp extends OrderEvent {
	public readonly type = "OrderPickedUp";
}
