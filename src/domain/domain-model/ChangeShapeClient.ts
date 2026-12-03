import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";
import type { Item } from "./Item.ts";
import type {
	DomainModelFact,
	DomainModelFactObserver,
	ItemAnswer,
} from "./types.ts";

export class ChangeShapeClient extends ObservedComponent<DomainModelFact> {
	private readonly item: Item;

	public constructor(item: Item, observe: DomainModelFactObserver = () => {}) {
		super("ChangeShapeClient", observe);
		this.item = item;
	}

	public changeShape(shape: Shape): Promise<ItemAnswer> {
		const clientId = this.id;
		const change = `change its shape to ${shape}`;
		this.emit({ kind: "ChangeRequested", clientId, change });
		const answer = this.item.changeShape(shape);
		this.emit({ kind: "AnswerReceived", clientId, answer });
		return Promise.resolve(answer);
	}
}
