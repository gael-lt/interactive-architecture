import type { CommandMiddleware } from "../bus-middleware/CommandMiddleware.ts";
import type { OrderRow } from "../coffee-shop-transaction-script/Order.ts";
import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";

export class TransactionMiddleware
	extends ObservedComponent<CoffeeShopFact>
	implements CommandMiddleware<ScriptResult>
{
	private readonly database: OrderDatabase;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("TransactionMiddleware", observe);
		this.database = database;
	}

	public async handle(
		_command: Command,
		next: () => Promise<ScriptResult>,
	): Promise<ScriptResult> {
		this.emit({
			kind: "RequestReceived",
			need: "I need a transaction before anything changes",
		});
		this.ask("to start a transaction");
		const savepoint = await this.database.startTransaction();
		this.emit({
			kind: "MiddlewareContinued",
			middlewareId: this.id,
			work: "The transaction is open",
		});

		const result = await this.runOrRollBack(next, savepoint);
		await this.endTransaction(result, savepoint);
		this.emit({
			kind: "MiddlewareReturned",
			middlewareId: this.id,
			work: "The transaction is over",
		});
		return result;
	}

	private async runOrRollBack(
		next: () => Promise<ScriptResult>,
		savepoint: readonly OrderRow[],
	): Promise<ScriptResult> {
		try {
			return await next();
		} catch (error) {
			await this.rollBack("the command failed, so I undo it", savepoint);
			throw error;
		}
	}

	private async endTransaction(
		result: ScriptResult,
		savepoint: readonly OrderRow[],
	): Promise<void> {
		if (result.kind === "rejected") {
			return this.rollBack("the command was refused, so I undo it", savepoint);
		}
		this.decide(true, "the command succeeded, so I keep its changes");
		this.ask("to commit the transaction");
		await this.database.commit();
	}

	private async rollBack(
		decision: string,
		savepoint: readonly OrderRow[],
	): Promise<void> {
		this.decide(false, decision);
		this.ask("to roll back the transaction");
		await this.database.rollBack(savepoint);
	}

	private decide(accepted: boolean, decision: string): void {
		this.emit({ kind: "DecisionMade", accepted, decision });
	}

	private ask(request: string): void {
		this.emit({
			kind: "CollaboratorAsked",
			collaboratorId: this.database.id,
			request,
		});
	}
}
