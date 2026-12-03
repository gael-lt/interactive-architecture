import type { Query } from "./Query.ts";

export interface QueryMiddleware<Result> {
	readonly id: string;

	handle(query: Query, next: () => Promise<Result>): Promise<Result>;
}
