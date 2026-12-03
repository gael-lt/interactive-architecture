import type { OrderRepository } from "../coffee-shop-repository/OrderRepository.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import { UseCase } from "../coffee-shop-transaction-script/UseCase.ts";
import type { Command } from "../command-bus/Command.ts";
import type { CommandHandler } from "../command-bus/CommandHandler.ts";

export abstract class OrderCommandHandler<CommandType extends Command>
	extends UseCase
	implements CommandHandler<CommandType, ScriptResult>
{
	public readonly handlerId: string;
	protected readonly orders: OrderRepository;

	protected constructor(
		id: string,
		orders: OrderRepository,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.handlerId = id;
		this.orders = orders;
	}

	public abstract shouldHandle(command: Command): command is CommandType;

	public abstract handle(command: CommandType): Promise<ScriptResult>;

	protected reply(result: ScriptResult): ScriptResult {
		return result;
	}
}
