import { ScriptController } from "../coffee-shop-transaction-script/ScriptController.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import type { CommandBus } from "../command-bus/CommandBus.ts";

export abstract class CommandController extends ScriptController {
	private readonly commandBus: CommandBus<ScriptResult>;

	protected constructor(
		id: string,
		commandBus: CommandBus<ScriptResult>,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.commandBus = commandBus;
	}

	protected async dispatch(command: Command): Promise<ScriptResult> {
		this.receive(`I need to turn it into a ${command.type} command`);
		this.emit({ kind: "CommandDispatched", command });
		const result = await this.commandBus.dispatch(command);
		this.emit({ kind: "ConfirmationReceived", command, result });
		return this.reply(result);
	}
}
