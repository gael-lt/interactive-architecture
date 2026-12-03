import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";

export interface Item {
	readonly id: ItemId;
	readonly shape: Shape;
	readonly color: Color;
}

export interface ItemRow {
	readonly id: ItemId;
	readonly look: `${Color} ${Shape}`;
}

export type RepositoryFact =
	| {
			readonly kind: "RequestSent";
			readonly clientId: string;
			readonly request: string;
	  }
	| { readonly kind: "RequestReceived"; readonly need: string }
	| { readonly kind: "RowRequested"; readonly request: string }
	| {
			readonly kind: "RowRead";
			readonly id: ItemId;
			readonly row: ItemRow | undefined;
	  }
	| { readonly kind: "RowSaved"; readonly row: ItemRow }
	| { readonly kind: "ItemMapped"; readonly mapping: string }
	| { readonly kind: "ResponseReturned"; readonly answer: string }
	| { readonly kind: "ItemReceived"; readonly item: Item | undefined }
	| { readonly kind: "SaveConfirmed"; readonly id: ItemId };

export type RepositoryFactObserver = DomainFactObserver<RepositoryFact>;
