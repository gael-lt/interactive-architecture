# Vision

## In one sentence

Interactive architecture teaches software architecture patterns by running real TypeScript implementations step by step, then assembling them, one pattern at a time, from a plain transaction script into a CQRS, event-sourced coffee shop.

## Who it is for

Developers who have heard of command buses, repositories, CQRS, or event sourcing, but have never seen how each piece earns its place. Readers should not need prior knowledge of Domain-Driven Design. They need to be able to read TypeScript.

## Principles

- **Real code, not animations of code.** Every diagram is driven by facts emitted by a working implementation. What the learner sees is what the code did.
- **Execute once, explore many times.** An action runs once and is recorded. Next and End step through the recording; playback never re-executes the domain.
- **One problem per step.** Every new pattern fixes a problem the learner can see in the previous stage. If we cannot show the problem, the pattern does not belong in the journey yet.
- **Same actions, different architecture.** The coffee shop actions stay the same across the journey stages, so the architecture is the only thing that changes.
- **Honest trade-offs.** Each stage states its cost: more components, more indirection, eventual consistency. A transaction script is the right answer for many systems.
- **Technical blueprint style.** Diagrams look like engineering drawings: precise, calm, and readable.

## Two tracks

| Track        | Purpose                                                     | Domain                                                  |
| ------------ | ----------------------------------------------------------- | ------------------------------------------------------- |
| **Patterns** | Show one pattern's mechanism alone, with nothing around it. | Abstract and minimal: an item with a shape and a color. |
| **Journey**  | Show the same use case evolving as patterns are added.      | The coffee shop.                                        |

Each journey stage links to the pattern page that explains the newly introduced piece. The journey stages are built from the same domain classes as the pattern pages, which shows that the patterns compose.

## The coffee shop scenario

A small coffee shop takes orders at the counter. A barista prepares them. The customer collects them at the pickup counter.

### Language

| Term          | Meaning                                                            |
| ------------- | ------------------------------------------------------------------ |
| Order         | A customer's request for one or more drinks.                       |
| Barista queue | The orders waiting to be prepared or in preparation, oldest first. |
| Pickup screen | The customer names whose orders are ready to collect.              |

### Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Placed: PlaceOrder
    Placed --> Preparing: StartPreparing
    Preparing --> Ready: MarkReady
    Ready --> PickedUp: PickUp
    PickedUp --> [*]
```

### Use cases

| Kind    | Name              | Behavior                                                  |
| ------- | ----------------- | --------------------------------------------------------- |
| Command | `PlaceOrder`      | Create an order for a customer name and a list of drinks. |
| Command | `StartPreparing`  | The barista starts working on an order.                   |
| Command | `MarkReady`       | The barista finishes an order.                            |
| Command | `PickUp`          | The customer collects an order.                           |
| Query   | `GetOrder`        | Show an order and its current status.                     |
| Query   | `GetPickupScreen` | List the customer names whose orders are ready.           |

### Business rules

- An order contains at least one drink.
- An order moves only forward through its lifecycle, one state at a time.
- An order cannot be prepared, marked ready, or picked up twice.

### Side effect

When an order becomes ready, the customer is notified.

### Why this scenario

| Pattern need                                                 | Coffee shop answer                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------- |
| Rules worth protecting (Domain Model)                        | The lifecycle is a state machine with several transitions to guard. |
| A reaction outside the main flow (Event Bus)                 | Notifying the customer when an order is ready.                      |
| Screens shaped differently from the write model (Projection) | The barista queue and the pickup screen, both from the same orders. |
| History that matters (Event Sourcing)                        | "What happened to order 42?" and preparation times.                 |

## The journey

| Stage | Name                | Pattern introduced    | Problem it fixes                                                                               |
| ----- | ------------------- | --------------------- | ---------------------------------------------------------------------------------------------- |
| 0     | Transaction Script  | —                     | Starting point.                                                                                |
| 1     | Domain Model        | Aggregate             | Lifecycle rules are copied across scripts and drift apart.                                     |
| 2     | Repository          | Repository            | Every controller repeats the mapping between rows and the `Order` aggregate.                   |
| 3     | Command Bus         | Command Bus           | Controllers know every collaborator; writes have no single entry point.                        |
| 4     | Bus Middleware      | Middleware            | Logging, validation, and transaction handling are copied into every handler.                   |
| 5     | Query Bus           | Query Bus             | Reads skip the pipeline that writes now go through.                                            |
| 6     | Event Bus           | Domain events         | Notifying the customer is hard-wired into the `MarkReady` handler.                             |
| 7     | Projection and CQRS | Read model projection | The pickup screen filters the write model on every read, and its shape is dictated by it.      |
| 8     | Event Sourcing      | Event store           | The system already publishes every change, yet stores only the latest state and loses history. |

### Stage 0 — Transaction Script

One controller per use case. `MarkReadyController` loads the order row, checks the status, updates the row, and notifies the customer, all inline. `GetPickupScreen` asks the database for the ready orders and keeps the customer names.

Key moment: the same status check appears in several controllers, side by side.

### Stage 1 — Domain Model

The lifecycle rules move into an `Order` aggregate: `order.markReady()` rejects an order that was never started. Controllers still read rows, build the aggregate, call it, and write rows back.

Key moment: picking up an order that is not ready is rejected by the aggregate, not by the controller. The mapping code stays visibly clumsy on purpose.

### Stage 2 — Repository

`orders.get(id)` and `orders.save(order)` replace the mapping code. Controllers no longer know how orders are stored.

Key moment: the controllers shrink to load, act, save.

### Stage 3 — Command Bus

Controllers build a command such as `MarkReady` and dispatch it. One handler per command loads the aggregate through the repository, calls it, and saves it.

Key moment: the controller depends on the bus only.

### Stage 4 — Bus Middleware

The command bus pipeline gains logging, validation, and a transaction middleware.

Key moment: an invalid `PlaceOrder` with no drinks is stopped by the validation middleware before reaching its handler.

### Stage 5 — Query Bus

`GetOrder` and `GetPickupScreen` become queries with their own handlers, dispatched through a query bus with its own middleware.

Key moment: reads and writes now follow symmetrical paths, still over the same storage.

### Stage 6 — Event Bus

The `Order` aggregate records domain events such as `OrderMarkedReady`. After the transaction commits, a middleware publishes them on the event bus. `NotifyCustomerWhenOrderIsReady` subscribes.

Key moment: the `MarkReady` handler no longer knows a notification exists. Adding a new reaction requires no change to the write path.

### Stage 7 — Projection and CQRS

Subscribers maintain dedicated read models: the pickup screen and the barista queue. Query handlers read only from them. Writes and reads now use separate models: this is CQRS.

Key moments:

- One stream of events feeds two differently shaped screens.
- Eventual consistency: right after `MarkReady`, stepping one event at a time lets the learner query the pickup screen before its projection updates, and see a stale result.

### Stage 8 — Event Sourcing

The repository stores the aggregate's events instead of its state. Loading an order replays `OrderPlaced`, `PreparationStarted`, and `OrderMarkedReady` to rebuild it.

Key moments:

- Only the repository implementation changes. Command handlers, projections, and query handlers stay exactly the same.
- A new read model, such as average preparation time, is built by replaying past events, including orders placed before it existed.

## Pattern catalog

Each pattern has a standalone page in the Patterns track:

- Transaction Script
- Domain Model (Aggregate)
- Repository
- Command Bus
- Bus Middleware
- Query Bus
- Event Bus
- Read Model Projection
- CQRS
- Event Sourcing

## Teaching devices

- **Stage diff.** New components are highlighted, replaced components fade out, unchanged components stay neutral.
- **Failure paths.** Each stage offers at least one rejected action, so learners see where errors surface as layers are added.
- **Source panel.** The source of the component active at the current event is shown next to the diagram.
- **Benefit line.** Each stage states what its solution does well.
- **Cost line.** Each stage states what it adds: components, indirection hops, consistency trade-offs.
- **Explanations in sync.** Each semantic event carries an explanation tied to the component it happens on. Components follow the information out and back, as described in the [explanation strategy](explanation-strategy.md).

## Non-goals

- Autoplay or seeking. Learning happens one deliberate step at a time.
- A production framework. Implementations are small and readable, not reusable libraries.
- Real infrastructure. Storage, buses, and notifications are in-memory; network, persistence, and distribution are out of scope.
- Exhaustive coverage of DDD. Aggregates appear only as far as the journey needs them.

## Success

A learner who walks the journey from stage 0 to stage 8 can explain, for each pattern, the problem it solves, what it costs, and where it sits in the final architecture.
