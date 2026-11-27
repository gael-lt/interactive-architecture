import type { ComponentType } from 'react'
import { CommandBusPatternDiagram } from './command-bus/CommandBusPatternDiagram.tsx'
import { EventBusPatternDiagram } from './event-bus/EventBusPatternDiagram.tsx'
import { QueryBusPatternDiagram } from './query-bus/QueryBusPatternDiagram.tsx'
import { TransactionScriptPatternDiagram } from './transaction-script/TransactionScriptPatternDiagram.tsx'

export interface PatternRegistryEntry {
  readonly id: 'transaction-script' | 'command-bus' | 'event-bus' | 'query-bus'
  readonly path: string
  readonly label: string
  readonly title: string
  readonly scene: ComponentType
}

export const patternRegistry: readonly PatternRegistryEntry[] = [
  {
    id: 'transaction-script',
    path: '/transaction-script',
    label: 'Transaction Script',
    title: 'Transaction Script',
    scene: TransactionScriptPatternDiagram,
  },
  {
    id: 'command-bus',
    path: '/command-bus',
    label: 'Command Bus',
    title: 'Command Bus',
    scene: CommandBusPatternDiagram,
  },
  {
    id: 'event-bus',
    path: '/event-bus',
    label: 'Event Bus',
    title: 'Event Bus',
    scene: EventBusPatternDiagram,
  },
  {
    id: 'query-bus',
    path: '/query-bus',
    label: 'Query Bus',
    title: 'Query Bus',
    scene: QueryBusPatternDiagram,
  },
]

export const defaultPatternPath = '/command-bus'

export function findPatternByPath(pathname: string): PatternRegistryEntry | undefined {
  return patternRegistry.find((pattern) => pattern.path === pathname)
}
