import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { CoffeeShopFact, ScriptResult } from "./types.ts";

export abstract class ShopClient extends ObservedComponent<CoffeeShopFact> {
	protected async request(
		controllerId: string,
		purpose: string,
		runScript: () => Promise<ScriptResult>,
	): Promise<ScriptResult> {
		const clientId = this.id;
		this.emit({ kind: "RequestSent", clientId, controllerId, purpose });
		const result = await runScript();
		this.emit({ kind: "ResponseReceived", clientId, result });
		return result;
	}
}
