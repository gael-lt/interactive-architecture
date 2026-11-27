import type { ItemId } from '../shared/ItemId.ts'
import type { Shape } from '../shared/Shape.ts'
import { Event } from './Event.ts'

export class ShapeHasChanged extends Event {
  public readonly type = 'ShapeHasChanged'
  public readonly id: ItemId
  public readonly shape: Shape

  public constructor(id: ItemId, shape: Shape) {
    super()
    this.id = id
    this.shape = shape
  }
}
