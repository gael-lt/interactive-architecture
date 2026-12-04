import { OrderEvent } from "./OrderEvent.ts";

export class OrderPlaced extends OrderEvent {
	public readonly type = "OrderPlaced";
}
