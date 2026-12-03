import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { CoffeeShopFact, ScriptResult } from "./types.ts";

export abstract class ScriptController extends ObservedComponent<CoffeeShopFact> {
	protected receive(need: string): void {
		this.emit({ kind: "RequestReceived", need });
	}

	protected ask(
		collaborator: Pick<ObservedComponent<CoffeeShopFact>, "id">,
		request: string,
	): void {
		this.emit({
			kind: "CollaboratorAsked",
			collaboratorId: collaborator.id,
			request,
		});
	}

	protected accept(decision: string): void {
		this.emit({ kind: "DecisionMade", accepted: true, decision });
	}

	protected reject(reason: string): ScriptResult {
		const decision = `${reason}, so I refuse`;
		this.emit({ kind: "DecisionMade", accepted: false, decision });
		return this.reply({ kind: "rejected", reason });
	}

	protected relayRefusal(reason: string): ScriptResult {
		this.emit({
			kind: "DecisionMade",
			accepted: false,
			decision: "Order refused, so I save nothing",
		});
		return this.reply({ kind: "rejected", reason });
	}

	protected reply(result: ScriptResult): ScriptResult {
		this.emit({ kind: "ResponseReturned", result });
		return result;
	}
}
