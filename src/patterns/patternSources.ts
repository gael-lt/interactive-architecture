export interface PatternSource {
	readonly title: string;
	readonly author: string;
	readonly url: string;
	readonly lesson: string;
}

const transactionScript: readonly PatternSource[] = [
	{
		title: "Transaction Script",
		author: "Martin Fowler",
		url: "https://martinfowler.com/eaaCatalog/transactionScript.html",
		lesson:
			"The definition of the pattern. Scripts can share common steps by moving them into subprocedures.",
	},
	{
		title: "Beck Design Rules",
		author: "Martin Fowler, on Kent Beck's rules",
		url: "https://martinfowler.com/bliki/BeckDesignRules.html",
		lesson:
			"Kent Beck's rules of simple design ask for no duplication and as few elements as possible.",
	},
	{
		title: "Clarified CQRS",
		author: "Udi Dahan",
		url: "https://udidahan.com/2009/12/09/clarified-cqrs/",
		lesson:
			"One system can mix both: a transaction script for some commands, a domain model for others.",
	},
];

const domainModel: readonly PatternSource[] = [
	{
		title: "Anemic Domain Model",
		author: "Martin Fowler",
		url: "https://martinfowler.com/bliki/AnemicDomainModel.html",
		lesson:
			"Objects without behavior have all the costs of a domain model and none of its benefits.",
	},
	{
		title: "Effective Aggregate Design",
		author: "Vaughn Vernon",
		url: "https://kalele.io/effective-aggregate-design/",
		lesson:
			"Three essays on choosing what belongs inside one aggregate, and what does not.",
	},
	{
		title: "Always-Valid Domain Model",
		author: "Vladimir Khorikov",
		url: "https://enterprisecraftsmanship.com/posts/always-valid-domain-model/",
		lesson:
			"An object that checks its own rules frees every caller from remembering them.",
	},
	{
		title: "Domain model purity vs. domain model completeness",
		author: "Vladimir Khorikov",
		url: "https://enterprisecraftsmanship.com/posts/domain-model-purity-completeness/",
		lesson: "What to do with a rule that needs data from the database.",
	},
	{
		title: "Strengthening your domain: a primer",
		author: "Jimmy Bogard",
		url: "https://lostechies.com/jimmybogard/2010/02/04/strengthening-your-domain-a-primer/",
		lesson:
			"The code smells that tell you when rules should move into your objects.",
	},
];

const repository: readonly PatternSource[] = [
	{
		title: "Repository",
		author: "Edward Hieatt and Rob Mee",
		url: "https://martinfowler.com/eaaCatalog/repository.html",
		lesson:
			"The definition of the pattern, from Martin Fowler's catalog: stored objects that look like a collection in memory.",
	},
	{
		title: "Repository Pattern",
		author: "Harry Percival and Bob Gregory",
		url: "https://www.cosmicpython.com/book/chapter_02_repository",
		lesson:
			"A full example with its pros and cons, and the advice to skip the pattern for simple CRUD.",
	},
	{
		title: "DDD Aggregate",
		author: "Martin Fowler",
		url: "https://martinfowler.com/bliki/DDD_Aggregate.html",
		lesson: "Why an aggregate is always loaded and saved as a whole.",
	},
];

const commandBus: readonly PatternSource[] = [
	{
		title: "Meanwhile... on the command side of my architecture",
		author: "Steven van Deursen",
		url: "https://blogs.cuttingedge.it/steven/posts/2011/meanwhile-on-the-command-side-of-my-architecture/",
		lesson:
			"How separating commands from their handlers makes an application easier to extend.",
	},
	{
		title: "Explicit Architecture",
		author: "Herberto Graça",
		url: "https://herbertograca.com/2017/11/16/explicit-architecture-01-ddd-hexagonal-onion-clean-cqrs-how-i-put-it-all-together/",
		lesson:
			"Compares the same application with and without a bus, and shows where handlers belong.",
	},
	{
		title: "Commands and Command Handler",
		author: "Harry Percival and Bob Gregory",
		url: "https://www.cosmicpython.com/book/chapter_10_commands",
		lesson: "How commands differ from events, above all when something fails.",
	},
	{
		title: "Are CQRS commands part of the domain model?",
		author: "Vladimir Khorikov",
		url: "https://enterprisecraftsmanship.com/posts/cqrs-commands-part-domain-model/",
		lesson: "Commands are an explicit list of what clients can do.",
	},
];

const busMiddleware: readonly PatternSource[] = [
	{
		title: "Tackling cross-cutting concerns with a mediator pipeline",
		author: "Jimmy Bogard",
		url: "https://lostechies.com/jimmybogard/2014/09/09/tackling-cross-cutting-concerns-with-a-mediator-pipeline/",
		lesson:
			"Which kinds of work fit around a handler, such as validation, logging, and transactions.",
	},
	{
		title: "Meanwhile... on the command side of my architecture",
		author: "Steven van Deursen",
		url: "https://blogs.cuttingedge.it/steven/posts/2011/meanwhile-on-the-command-side-of-my-architecture/",
		lesson:
			"Builds a transaction and a retry step, and shows what goes wrong when their order is reversed.",
	},
	{
		title: "Modular Monolith with DDD",
		author: "Kamil Grzybek",
		url: "https://github.com/kgrzybek/modular-monolith-with-ddd",
		lesson:
			"A complete application that wraps each command in logging, validation, and a unit of work.",
	},
];

const queryBus: readonly PatternSource[] = [
	{
		title: "Meanwhile... on the query side of my architecture",
		author: "Steven van Deursen",
		url: "https://blogs.cuttingedge.it/steven/posts/2011/meanwhile-on-the-query-side-of-my-architecture/",
		lesson:
			"Why one shape for every query makes logging, caching, and security easier to add.",
	},
	{
		title: "Command Query Separation",
		author: "Martin Fowler",
		url: "https://martinfowler.com/bliki/CommandQuerySeparation.html",
		lesson:
			"The principle behind the pattern: a query returns data and changes nothing, so it is safe to call anywhere.",
	},
	{
		title: "Are CQRS commands part of the domain model?",
		author: "Vladimir Khorikov",
		url: "https://enterprisecraftsmanship.com/posts/cqrs-commands-part-domain-model/",
		lesson: "Why reads do not need a domain model.",
	},
];

const eventBus: readonly PatternSource[] = [
	{
		title: "What do you mean by “Event-Driven”?",
		author: "Martin Fowler",
		url: "https://martinfowler.com/articles/201701-event-driven.html",
		lesson:
			"Events reduce coupling, but they can hide the larger flow. An event should not be a command in disguise.",
	},
	{
		title: "Events and the Message Bus",
		author: "Harry Percival and Bob Gregory",
		url: "https://www.cosmicpython.com/book/chapter_08_events_and_message_bus",
		lesson: "Builds an event bus step by step, then lists its pros and cons.",
	},
	{
		title: "A better domain events pattern",
		author: "Jimmy Bogard",
		url: "https://lostechies.com/jimmybogard/2014/05/13/a-better-domain-events-pattern/",
		lesson:
			"Another choice: handle events before the commit, in the same transaction as the change.",
	},
	{
		title: "Transactional outbox",
		author: "Chris Richardson",
		url: "https://microservices.io/patterns/data/transactional-outbox.html",
		lesson: "How to avoid losing an event when a program crashes.",
	},
	{
		title: "Correlation id and causation id in evented systems",
		author: "Robert Pankowecki",
		url: "https://blog.arkency.com/correlation-id-and-causation-id-in-evented-systems/",
		lesson: "How to find out which message caused which event.",
	},
];

const projection: readonly PatternSource[] = [
	{
		title: "CQRS",
		author: "Martin Fowler",
		url: "https://martinfowler.com/bliki/CQRS.html",
		lesson:
			"When two models help, and a warning that they add risky complexity to most systems.",
	},
	{
		title: "Guide to Projections and Read Models",
		author: "Oskar Dudycz",
		url: "https://event-driven.io/en/projections_and_read_models_in_event_driven_architecture/",
		lesson:
			"How to update a read model, rebuild it, and handle an event that arrives twice.",
	},
	{
		title: "Clarified CQRS",
		author: "Udi Dahan",
		url: "https://udidahan.com/2009/12/09/clarified-cqrs/",
		lesson:
			"What a user sees on a screen may already be old, so why not read from a copy made for that screen?",
	},
];

const eventSourcing: readonly PatternSource[] = [
	{
		title: "Event Sourcing",
		author: "Martin Fowler",
		url: "https://martinfowler.com/eaaDev/EventSourcing.html",
		lesson:
			"What you can do with stored events, and why replaying them is difficult when other systems are involved.",
	},
	{
		title: "How to get the current entity state from events?",
		author: "Oskar Dudycz",
		url: "https://event-driven.io/en/how_to_get_the_current_entity_state_in_event_sourcing/",
		lesson: "Replaying events in code, and why most systems need no snapshots.",
	},
	{
		title: "Events Evolution, Versioning, and Migration",
		author: "Valerii Udodov",
		url: "https://valerii-udodov.com/posts/event-sourcing/events-versioning/",
		lesson: "What to do when the format of an event has to change.",
	},
	{
		title: "Why Event Sourcing is a microservice communication anti-pattern",
		author: "Oliver Libutzki",
		url: "https://dev.to/olibutzki/why-event-sourcing-is-a-microservice-anti-pattern-3mcj",
		lesson:
			"Stored events are private, like database tables. Other systems should get events made for them.",
	},
];

export const patternSources = {
	transactionScript,
	domainModel,
	repository,
	commandBus,
	busMiddleware,
	queryBus,
	eventBus,
	projection,
	eventSourcing,
};
