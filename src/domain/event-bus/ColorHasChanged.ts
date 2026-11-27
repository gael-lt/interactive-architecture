import type { Color } from '../shared/Color.ts'
import type { ItemId } from '../shared/ItemId.ts'
import { Event } from './Event.ts'

export class ColorHasChanged extends Event {
  public readonly type = 'ColorHasChanged'
  public readonly id: ItemId
  public readonly color: Color

  public constructor(id: ItemId, color: Color) {
    super()
    this.id = id
    this.color = color
  }
}
