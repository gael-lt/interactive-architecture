import type { ChangeShape } from './ChangeShape.ts'
import type { Command } from './Command.ts'
import type { CommandHandler } from './CommandHandler.ts'

export class ChangeShapeHandler implements CommandHandler<ChangeShape> {
  public readonly handlerId = 'change-shape-handler'

  public shouldHandle(command: Command): command is ChangeShape {
    return command.type === 'ChangeShape'
  }

  public handle(): Promise<void> {
    return Promise.resolve()
  }
}
