import { SHAPES, type Shape } from '../shared/Shape.ts'
import type { GetItemShapeQuery } from './GetItemShapeQuery.ts'
import type { Query } from './Query.ts'
import type { QueryHandler } from './QueryHandler.ts'
import type { RandomSource } from './types.ts'

const DEFAULT_SHAPE: Shape = 'square'

export class GetItemShapeHandler implements QueryHandler<GetItemShapeQuery, Shape> {
  public readonly handlerId = 'get-item-shape-handler'
  private readonly random: RandomSource

  public constructor(random: RandomSource) {
    this.random = random
  }

  public shouldHandle(query: Query): query is GetItemShapeQuery {
    return query.type === 'GetItemShapeQuery'
  }

  public handle(): Promise<Shape> {
    const index = Math.floor(this.random() * SHAPES.length)
    return Promise.resolve(SHAPES[index] ?? DEFAULT_SHAPE)
  }
}
