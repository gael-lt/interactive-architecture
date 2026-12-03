import type { Color } from "../shared/Color.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Item } from "./Item.ts";
import type {
	DomainModelFact,
	DomainModelFactObserver,
	ItemAnswer,
} from "./types.ts";

export class ChangeColorClient extends ObservedComponent<DomainModelFact> {
	private readonly item: Item;

	public constructor(item: Item, observe: DomainModelFactObserver = () => {}) {
		super("ChangeColorClient", observe);
		this.item = item;
	}

	public changeColor(color: Color): Promise<ItemAnswer> {
		const clientId = this.id;
		const change = `change its color to ${color}`;
		this.emit({ kind: "ChangeRequested", clientId, change });
		const answer = this.item.changeColor(color);
		this.emit({ kind: "AnswerReceived", clientId, answer });
		return Promise.resolve(answer);
	}
}
