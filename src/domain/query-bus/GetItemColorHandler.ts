import { COLORS, type Color } from '../shared/Color.ts'
import type { GetItemColorQuery } from './GetItemColorQuery.ts'
import type { Query } from './Query.ts'
import type { QueryHandler } from './QueryHandler.ts'
import type { RandomSource } from './types.ts'

const DEFAULT_COLOR: Color = 'teal'

export class GetItemColorHandler implements QueryHandler<GetItemColorQuery, Color> {
  public readonly handlerId = 'get-item-color-handler'
  private readonly random: RandomSource

  public constructor(random: RandomSource) {
    this.random = random
  }

  public shouldHandle(query: Query): query is GetItemColorQuery {
    return query.type === 'GetItemColorQuery'
  }

  public handle(): Promise<Color> {
    const index = Math.floor(this.random() * COLORS.length)
    return Promise.resolve(COLORS[index] ?? DEFAULT_COLOR)
  }
}
