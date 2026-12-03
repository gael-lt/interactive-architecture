import type { ScriptResult } from "../../domain/coffee-shop-transaction-script/types.ts";

export function describeResult(result: ScriptResult): string {
	switch (result.kind) {
		case "order":
			return `${result.order.id} is ${result.order.status}`;
		case "pickup-screen":
			return `Ready: ${result.customerNames.join(", ") || "nobody"}`;
		case "rejected":
			return `Rejected: ${result.reason}`;
	}
}
