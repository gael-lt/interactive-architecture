import type { ScriptResult } from "../coffee-shop-transaction-script/types.ts";
import { Query } from "../query-bus/Query.ts";

export class GetPickupScreen extends Query<ScriptResult> {
	public readonly type = "GetPickupScreen";
}
