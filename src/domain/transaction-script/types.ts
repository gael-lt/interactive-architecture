import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";
import type { ItemEntity } from "./Database.ts";

export type TransactionScriptFact =
	| {
			readonly kind: "UpdateRequested";
			readonly id: ItemId;
			readonly shape: Shape;
			readonly color: Color;
	  }
	| {
			readonly kind: "UpdateStarted";
			readonly id: ItemId;
			readonly shape: Shape;
			readonly color: Color;
	  }
	| {
			readonly kind: "UpdateValidated";
			readonly id: ItemId;
			readonly shape: Shape;
			readonly color: Color;
	  }
	| {
			readonly kind: "SaveRequested";
			readonly id: ItemId;
			readonly shape: Shape;
			readonly color: Color;
	  }
	| {
			readonly kind: "ItemSaved";
			readonly item: ItemEntity;
	  }
	| {
			readonly kind: "UpdateReturned";
			readonly id: ItemId;
	  }
	| {
			readonly kind: "UpdateCompleted";
			readonly id: ItemId;
	  }
	| {
			readonly kind: "ReadRequested";
			readonly id: ItemId;
	  }
	| {
			readonly kind: "ReadStarted";
			readonly id: ItemId;
	  }
	| {
			readonly kind: "ItemRequested";
			readonly id: ItemId;
	  }
	| {
			readonly kind: "ItemRead";
			readonly id: ItemId;
			readonly item: ItemEntity | undefined;
	  }
	| {
			readonly kind: "ItemChecked";
			readonly id: ItemId;
			readonly found: boolean;
	  }
	| {
			readonly kind: "ReadReturned";
			readonly id: ItemId;
			readonly found: boolean;
	  }
	| {
			readonly kind: "ReadCompleted";
			readonly id: ItemId;
			readonly item: ItemEntity | undefined;
	  };

export type TransactionScriptFactObserver =
	DomainFactObserver<TransactionScriptFact>;
