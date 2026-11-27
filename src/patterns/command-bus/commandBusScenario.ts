import { ChangeColor } from '../../domain/command-bus/ChangeColor.ts'
import { ChangeColorHandler } from '../../domain/command-bus/ChangeColorHandler.ts'
import { ChangeShape } from '../../domain/command-bus/ChangeShape.ts'
import { ChangeShapeHandler } from '../../domain/command-bus/ChangeShapeHandler.ts'
import { CommandBus } from '../../domain/command-bus/CommandBus.ts'
import { CommandBusClient } from '../../domain/command-bus/CommandBusClient.ts'
import type { CommandBusFactObserver } from '../../domain/command-bus/types.ts'
import type { PatternAction } from '../types.ts'
import {
  commandBusComponentIds,
  type CommandBusGraph,
  type CommandBusSnapshot,
} from './types.ts'

export function createCommandBusGraph(
  observe: CommandBusFactObserver,
): CommandBusGraph {
  const changeShapeHandler = new ChangeShapeHandler()
  const changeColorHandler = new ChangeColorHandler()
  const bus = new CommandBus(observe)
  bus.register(changeShapeHandler)
  bus.register(changeColorHandler)
  const client = new CommandBusClient(bus, observe)

  return {
    client,
    bus,
    changeShapeHandler,
    changeColorHandler,
    components: [
      { id: commandBusComponentIds.client, type: 'CommandBusClient' },
      { id: commandBusComponentIds.bus, type: 'CommandBus' },
      { id: commandBusComponentIds.changeShapeHandler, type: 'ChangeShapeHandler' },
      { id: commandBusComponentIds.changeColorHandler, type: 'ChangeColorHandler' },
    ],
    edges: [
      {
        id: 'command-bus-client-to-bus',
        source: commandBusComponentIds.client,
        target: commandBusComponentIds.bus,
      },
      {
        id: 'command-bus-to-change-shape',
        source: commandBusComponentIds.bus,
        target: commandBusComponentIds.changeShapeHandler,
      },
      {
        id: 'command-bus-to-change-color',
        source: commandBusComponentIds.bus,
        target: commandBusComponentIds.changeColorHandler,
      },
    ],
  }
}

export const commandBusActions = {
  changeShape: {
    execute: (graph: CommandBusGraph) =>
      graph.client.dispatch(new ChangeShape('item-1', 'circle')),
  } satisfies PatternAction<CommandBusGraph>,
  changeColor: {
    execute: (graph: CommandBusGraph) =>
      graph.client.dispatch(new ChangeColor('item-1', 'teal')),
  } satisfies PatternAction<CommandBusGraph>,
}

export function captureCommandBusSnapshot(): CommandBusSnapshot {
  return { completedHandlerIds: [] }
}
