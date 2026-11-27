import type { Color } from '../shared/Color.ts'
import type { ItemId } from '../shared/ItemId.ts'
import { ObservedComponent } from '../shared/ObservedComponent.ts'
import type { Shape } from '../shared/Shape.ts'
import type { ItemEntity } from './Database.ts'
import type { ReadItemController } from './ReadItemController.ts'
import type {
  TransactionScriptFact,
  TransactionScriptFactObserver,
} from './types.ts'
import type { UpdateItemController } from './UpdateItemController.ts'

export class TransactionScriptClient extends ObservedComponent<TransactionScriptFact> {
  private readonly updateController: UpdateItemController
  private readonly readController: ReadItemController

  public constructor(
    updateController: UpdateItemController,
    readController: ReadItemController,
    observe: TransactionScriptFactObserver = () => {},
  ) {
    super('transaction-script-client', observe)
    this.updateController = updateController
    this.readController = readController
  }

  public async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
    this.emit({ kind: 'UpdateRequested', id, shape, color })
    await this.updateController.updateItem(id, shape, color)
    this.emit({ kind: 'UpdateCompleted', id })
  }

  public async getItem(id: ItemId): Promise<ItemEntity | undefined> {
    this.emit({ kind: 'ReadRequested', id })
    const result = await this.readController.getItem(id)
    this.emit({ kind: 'ReadCompleted', id, item: result })
    return result
  }
}
