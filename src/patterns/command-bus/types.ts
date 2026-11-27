import type {
  CommandBus,
} from '../../domain/command-bus/CommandBus.ts'
import type {
  CommandBusClient,
} from '../../domain/command-bus/CommandBusClient.ts'
import type {
  ChangeColorHandler,
} from '../../domain/command-bus/ChangeColorHandler.ts'
import type {
  ChangeShapeHandler,
} from '../../domain/command-bus/ChangeShapeHandler.ts'
import type { CommandBusFact } from '../../domain/command-bus/types.ts'
import type { SemanticEvent } from '../../simulation/types.ts'
import type { PatternGraph, PatternSceneState } from '../types.ts'

export const commandBusComponentIds = {
  client: 'command-bus-client',
  bus: 'command-bus',
  changeShapeHandler: 'change-shape-handler',
  changeColorHandler: 'change-color-handler',
} as const

export type CommandBusEvent = SemanticEvent<
  CommandBusFact['kind'],
  CommandBusFact
>

export interface CommandBusSnapshot {
  readonly completedHandlerIds: readonly string[]
}

export type CommandBusSceneState = PatternSceneState<CommandBusEvent> &
  CommandBusSnapshot

export interface CommandBusGraph extends PatternGraph {
  readonly client: CommandBusClient
  readonly bus: CommandBus
  readonly changeShapeHandler: ChangeShapeHandler
  readonly changeColorHandler: ChangeColorHandler
}
