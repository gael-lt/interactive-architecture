import type { Order } from "../coffee-shop-domain-model/Order.ts";
import type { Orders } from "../coffee-shop-repository/Orders.ts";
import { toOrderResult } from "../coffee-shop-repository/toOrderResult.ts";
import type {
	CoffeeShopFactObserver,
	OrderResult,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import { UseCase } from "../coffee-shop-transaction-script/UseCase.ts";
import type { Command } from "../command-bus/Command.ts";
import type { CommandHandler } from "../command-bus/CommandHandler.ts";

export type OrderResultFactory = (order: Order) => OrderResult;

export abstract class OrderCommandHandler<CommandType extends Command>
	extends UseCase
	implements CommandHandler<CommandType, ScriptResult>
{
	public readonly handlerId: string;
	protected readonly orders: Orders;
	protected readonly toResult: OrderResultFactory;

	protected constructor(
		id: string,
		orders: Orders,
		observe: CoffeeShopFactObserver,
		toResult: OrderResultFactory = toOrderResult,
	) {
		super(id, observe);
		this.handlerId = id;
		this.orders = orders;
		this.toResult = toResult;
	}

	public abstract shouldHandle(command: Command): command is CommandType;

	public abstract handle(command: CommandType): Promise<ScriptResult>;

	protected reply(result: ScriptResult): ScriptResult {
		return result;
	}
}
