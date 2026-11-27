import type { ColorHasChanged } from './ColorHasChanged.ts'
import type { Event } from './Event.ts'
import type { EventHandler } from './EventHandler.ts'

export class WhenColorHasChangedDoSomething implements EventHandler<ColorHasChanged> {
  public readonly subscriberId = 'when-color-has-changed-do-something'

  public shouldHandle(event: Event): event is ColorHasChanged {
    return event.type === 'ColorHasChanged'
  }

  public handle(): Promise<void> {
    return Promise.resolve()
  }
}
