import type { Color } from '../shared/Color.ts'
import type { ItemId } from '../shared/ItemId.ts'
import { Command } from './Command.ts'

export class ChangeColor extends Command {
  public readonly type = 'ChangeColor'
  public readonly id: ItemId
  public readonly color: Color

  public constructor(id: ItemId, color: Color) {
    super()
    this.id = id
    this.color = color
  }
}
