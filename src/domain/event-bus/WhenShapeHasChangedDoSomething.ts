import type { Event } from './Event.ts'
import type { EventHandler } from './EventHandler.ts'
import type { ShapeHasChanged } from './ShapeHasChanged.ts'

export class WhenShapeHasChangedDoSomething implements EventHandler<ShapeHasChanged> {
  public readonly subscriberId = 'when-shape-has-changed-do-something'

  public shouldHandle(event: Event): event is ShapeHasChanged {
    return event.type === 'ShapeHasChanged'
  }

  public handle(): Promise<void> {
    return Promise.resolve()
  }
}
