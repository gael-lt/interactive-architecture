export const patternImprovements = {
	transactionScript:
		"Each use case is written in one place, from the request to the answer, with no layers to go through.",
	domainModel:
		"Each business rule is written once, next to the data it protects, so no caller can skip it.",
	repository:
		"Business logic no longer depends on how data is stored, so you can change the storage, or test without a database.",
	commandBus:
		"The code that asks for a change is no longer coupled to the code that makes it, so you can replace a handler without touching its callers.",
	busMiddleware:
		"All handlers share the same behavior, such as logging, transactions, or permissions, without repeating it.",
	queryBus:
		"The code that asks a question is no longer coupled to the code that answers it. Middleware can also add logging, caching, or permissions to every read.",
	eventBus:
		"The code that publishes an event is not coupled to the code that reacts to it, so you can add a reaction without changing what already works.",
	projection:
		"Reads and writes no longer share a model, so each side has the shape it needs, and can be changed or scaled on its own.",
	eventSourcing:
		"Every change is kept, not only the latest state, so you have the full history and can rebuild any past state.",
} as const;
