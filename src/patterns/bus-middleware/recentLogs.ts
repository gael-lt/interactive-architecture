const VISIBLE_LOG_COUNT = 2;

interface LoggableEvent {
	readonly payload: {
		readonly kind: string;
		readonly middlewareId?: string;
		readonly logEntry?: string;
	};
}

export function findRecentLogs(
	history: readonly LoggableEvent[],
	middlewareId: string,
): readonly string[] {
	return history
		.filter(({ payload }) => payload.middlewareId === middlewareId)
		.flatMap(({ payload }) => payload.logEntry ?? [])
		.slice(-VISIBLE_LOG_COUNT);
}
