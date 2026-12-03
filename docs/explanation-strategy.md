# Explanation strategy

Tooltips follow the information as it travels through the diagram, from left to right and back again. At each step, one component says one thing in the first person.

## What each component explains

| Position | Example               | Steps                                                                                  |
| -------- | --------------------- | -------------------------------------------------------------------------------------- |
| Left     | A client              | Says what it asks for. At the end, says what it receives.                              |
| Middle   | A controller, a bus   | Says what it receives, what it decides or does, what it sends on, and what it returns. |
| Right    | A database, a handler | Says what it does and what it returns.                                                 |

A middle component has at least three steps: one when it receives, one for what happens inside it, and one when it returns.

## Example

A client sends a `ChangeShape` command through the command bus:

| Component          | Tooltip                                                                    |
| ------------------ | -------------------------------------------------------------------------- |
| CommandBusClient   | I send a ChangeShape command to CommandBus.                                |
| CommandBus         | I receive the ChangeShape command. I need to find its handler.             |
| CommandBus         | **Decision:** only ChangeShapeHandler handles ChangeShape, so I choose it. |
| CommandBus         | I send the ChangeShape command to ChangeShapeHandler.                      |
| ChangeShapeHandler | I execute the ChangeShape command and confirm to CommandBus.               |
| CommandBus         | The command is handled. I confirm to CommandBusClient.                     |
| CommandBusClient   | I receive the confirmation: ChangeShape is done.                           |

## Writing rules

- Write in the first person and the present tense.
- Start a decision with **Decision:** and give its reason.
- Name the component that receives the message.
- Explain refusals the same way: the component says why it refuses, then returns the refusal.
- Keep the tooltip to what happens now. Put the lesson about the pattern in the details panel, through `context`.

## In the code

1. The domain emits one fact per step. Never invent a step in the explanation.
2. The adapter sets `subjectIds` to the speaker, followed by the component it talks to. A step that happens inside a component has only the speaker. The order also sets the direction of the link animation.
3. The explanations file describes its components in a `ComponentCatalog` and builds each step with `explainStep` from `src/patterns/stepExplanation.tsx`.
4. Each explanations file exports a vocabulary built with `createVocabulary`. It gives every keyword the color of its component in the diagram. `explainStep` and `IntroText` apply it automatically, so write plain text and add new keywords to the vocabulary.
5. `src/patterns/explanationStrategy.test.ts` checks these rules. Add every action of a new pattern to it.
