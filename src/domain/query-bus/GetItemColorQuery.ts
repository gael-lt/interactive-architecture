import type { Color } from '../shared/Color.ts'
import type { ItemId } from '../shared/ItemId.ts'
import { Query } from './Query.ts'

export class GetItemColorQuery extends Query<Color> {
  public readonly type = 'GetItemColorQuery'
  public readonly id: ItemId

  public constructor(id: ItemId) {
    super()
    this.id = id
  }
}
