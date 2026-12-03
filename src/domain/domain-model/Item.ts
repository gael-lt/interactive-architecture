import type { Color } from "../shared/Color.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";
import type {
	DomainModelFact,
	DomainModelFactObserver,
	ItemAnswer,
	ItemState,
} from "./types.ts";

export class Item extends ObservedComponent<DomainModelFact> {
	private state: ItemState;

	public constructor(
		initialState: ItemState,
		observe: DomainModelFactObserver = () => {},
	) {
		super("Item", observe);
		this.state = initialState;
	}

	public changeShape(shape: Shape): ItemAnswer {
		return this.change({ ...this.state, shape });
	}

	public changeColor(color: Color): ItemAnswer {
		return this.change({ ...this.state, color });
	}

	public captureState(): ItemState {
		return this.state;
	}

	private change(next: ItemState): ItemAnswer {
		this.emit({ kind: "ChangeReceived", item: next });
		if (next.shape === "star" && next.color !== "amber") {
			return this.refuse(`a star must be amber, not ${next.color}`);
		}
		return this.accept(next);
	}

	private accept(next: ItemState): ItemAnswer {
		const decision = `${next.shape} / ${next.color} respects my rule, so I accept`;
		this.emit({ kind: "RuleChecked", accepted: true, decision });
		this.state = next;
		this.emit({ kind: "ItemChanged", item: next });
		return this.answer({ accepted: true, item: next });
	}

	private refuse(reason: string): ItemAnswer {
		const decision = `${reason}, so I refuse`;
		this.emit({ kind: "RuleChecked", accepted: false, decision });
		return this.answer({ accepted: false, reason });
	}

	private answer(answer: ItemAnswer): ItemAnswer {
		this.emit({ kind: "ChangeAnswered", answer });
		return answer;
	}
}
