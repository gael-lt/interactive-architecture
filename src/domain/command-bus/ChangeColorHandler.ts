import type { ChangeColor } from './ChangeColor.ts'
import type { Command } from './Command.ts'
import type { CommandHandler } from './CommandHandler.ts'

export class ChangeColorHandler implements CommandHandler<ChangeColor> {
  public readonly handlerId = 'change-color-handler'

  public shouldHandle(command: Command): command is ChangeColor {
    return command.type === 'ChangeColor'
  }

  public handle(): Promise<void> {
    return Promise.resolve()
  }
}
