import { OrderEvent } from "./OrderEvent.ts";

export class PreparationStarted extends OrderEvent {
	public readonly type = "PreparationStarted";
}
