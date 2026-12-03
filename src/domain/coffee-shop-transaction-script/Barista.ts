import type { MarkReadyController } from "./MarkReadyController.ts";
import type { OrderId } from "./Order.ts";
import { ShopClient } from "./ShopClient.ts";
import type { StartPreparingController } from "./StartPreparingController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

type StartPreparing = Pick<StartPreparingController, "id" | "startPreparing">;
type MarkReady = Pick<MarkReadyController, "id" | "markReady">;

export class Barista extends ShopClient {
	private readonly startPreparingController: StartPreparing;
	private readonly markReadyController: MarkReady;

	public constructor(
		startPreparingController: StartPreparing,
		markReadyController: MarkReady,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("Barista", observe);
		this.startPreparingController = startPreparingController;
		this.markReadyController = markReadyController;
	}

	public startPreparing(id: OrderId): Promise<ScriptResult> {
		const controller = this.startPreparingController;
		return this.request(controller.id, `start preparing ${id}`, () =>
			controller.startPreparing(id),
		);
	}

	public markReady(id: OrderId): Promise<ScriptResult> {
		const controller = this.markReadyController;
		return this.request(controller.id, `mark ${id} as ready`, () =>
			controller.markReady(id),
		);
	}
}
