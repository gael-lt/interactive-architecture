import type { ItemId } from '../shared/ItemId.ts'
import type { Shape } from '../shared/Shape.ts'
import { Query } from './Query.ts'

export class GetItemShapeQuery extends Query<Shape> {
  public readonly type = 'GetItemShapeQuery'
  public readonly id: ItemId

  public constructor(id: ItemId) {
    super()
    this.id = id
  }
}
