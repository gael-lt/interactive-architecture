import type { ItemId } from '../shared/ItemId.ts'
import type { Shape } from '../shared/Shape.ts'
import { Command } from './Command.ts'

export class ChangeShape extends Command {
  public readonly type = 'ChangeShape'
  public readonly id: ItemId
  public readonly shape: Shape

  public constructor(id: ItemId, shape: Shape) {
    super()
    this.id = id
    this.shape = shape
  }
}
