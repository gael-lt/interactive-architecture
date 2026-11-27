export type LogicalTime = number

export interface SemanticEvent<
  TKind extends string = string,
  TPayload = unknown,
> {
  readonly id: string
  readonly sequence: number
  readonly time: LogicalTime
  readonly duration: LogicalTime
  readonly kind: TKind
  readonly subjectIds: readonly string[]
  readonly payload: TPayload
  readonly causedBy?: string
  readonly explanationId: string
}

export interface Timeline<TEvent extends SemanticEvent = SemanticEvent> {
  readonly events: readonly TEvent[]
  readonly end: LogicalTime
}

export interface TimelineStep<TEvent extends SemanticEvent = SemanticEvent> {
  readonly time: LogicalTime
  readonly events: readonly TEvent[]
  readonly nextCursor: number
}

export interface PatternRecording<
  TEvent extends SemanticEvent = SemanticEvent,
  TSnapshot = unknown,
> {
  readonly initialSnapshot: TSnapshot
  readonly timeline: Timeline<TEvent>
  readonly actionCount: number
}

export interface RecordingContext {
  readonly actionId: string
  readonly firstSequence: number
  readonly startTime: LogicalTime
}

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'completed'

export interface PlaybackSnapshot {
  readonly status: PlaybackStatus
  readonly time: LogicalTime
  readonly cursor: number
  readonly end: LogicalTime
  readonly speed: number
  readonly eventCount: number
}
