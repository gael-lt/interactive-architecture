import type { Color } from "../shared/Color.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";

export interface ItemState {
	readonly shape: Shape;
	readonly color: Color;
}

export type ItemAnswer =
	| { readonly accepted: true; readonly item: ItemState }
	| { readonly accepted: false; readonly reason: string };

export type DomainModelFact =
	| {
			readonly kind: "ChangeRequested";
			readonly clientId: string;
			readonly change: string;
	  }
	| { readonly kind: "ChangeReceived"; readonly item: ItemState }
	| {
			readonly kind: "RuleChecked";
			readonly accepted: boolean;
			readonly decision: string;
	  }
	| { readonly kind: "ItemChanged"; readonly item: ItemState }
	| { readonly kind: "ChangeAnswered"; readonly answer: ItemAnswer }
	| {
			readonly kind: "AnswerReceived";
			readonly clientId: string;
			readonly answer: ItemAnswer;
	  };

export type DomainModelFactObserver = DomainFactObserver<DomainModelFact>;
