import type { ScriptResult } from "./types.ts";
import { UseCase } from "./UseCase.ts";

export abstract class ScriptController extends UseCase {
	protected reply(result: ScriptResult): ScriptResult {
		this.emit({ kind: "ResponseReturned", result });
		return result;
	}
}
