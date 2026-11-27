import type { Color } from '../shared/Color.ts'
import type { ItemId } from '../shared/ItemId.ts'
import { ObservedComponent } from '../shared/ObservedComponent.ts'
import type { Shape } from '../shared/Shape.ts'
import type {
  TransactionScriptFact,
  TransactionScriptFactObserver,
} from './types.ts'

export interface ItemEntity {
  readonly id: ItemId
  readonly shape: Shape
  readonly color: Color
}

function cloneItem(item: ItemEntity): ItemEntity {
  return { id: item.id, shape: item.shape, color: item.color }
}

export class Database extends ObservedComponent<TransactionScriptFact> {
  private readonly items: Map<ItemId, ItemEntity>
  private snapshot: readonly ItemEntity[] = []
  private snapshotValid = false

  public constructor(
    seedItems: readonly ItemEntity[] = [],
    observe: TransactionScriptFactObserver = () => {},
  ) {
    super('transaction-database', observe)
    this.items = new Map(seedItems.map((item) => [item.id, cloneItem(item)]))
  }

  public save(item: ItemEntity): Promise<void> {
    const savedItem = cloneItem(item)
    this.items.set(savedItem.id, savedItem)
    this.snapshotValid = false
    this.emit({ kind: 'ItemSaved', item: cloneItem(savedItem) })
    return Promise.resolve()
  }

  public getItem(id: ItemId): Promise<ItemEntity | undefined> {
    const item = this.items.get(id)
    const result = item ? cloneItem(item) : undefined
    this.emit({ kind: 'ItemRead', id, item: result ? cloneItem(result) : undefined })
    return Promise.resolve(result)
  }

  public updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
    return this.save({ id, shape, color })
  }

  public getAllItems(): readonly ItemEntity[] {
    if (!this.snapshotValid) {
      this.snapshot = Array.from(this.items.values(), cloneItem)
      this.snapshotValid = true
    }
    return this.snapshot
  }
}
