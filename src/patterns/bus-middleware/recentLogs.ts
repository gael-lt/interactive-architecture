const VISIBLE_LOG_COUNT = 2;

interface LoggableEvent {
	readonly payload: { readonly kind: string; readonly logEntry?: string };
}

export function findRecentLogs(
	history: readonly LoggableEvent[],
): readonly string[] {
	return history
		.flatMap(({ payload }) => payload.logEntry ?? [])
		.slice(-VISIBLE_LOG_COUNT);
}
