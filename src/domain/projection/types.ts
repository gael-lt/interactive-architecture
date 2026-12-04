import type { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";

export interface ColorGroup {
	readonly color: Color;
	readonly itemIds: readonly ItemId[];
}

export type ProjectionFact =
	| { readonly kind: "EventPublished"; readonly event: ColorHasChanged }
	| { readonly kind: "EventReceived"; readonly event: ColorHasChanged }
	| { readonly kind: "EventTranslated"; readonly event: ColorHasChanged }
	| { readonly kind: "ChangeRequested"; readonly event: ColorHasChanged }
	| {
			readonly kind: "ItemMoved";
			readonly event: ColorHasChanged;
			readonly groups: readonly ColorGroup[];
	  }
	| { readonly kind: "EventProjected"; readonly event: ColorHasChanged }
	| { readonly kind: "PublicationCompleted"; readonly event: ColorHasChanged }
	| { readonly kind: "ItemsRequested"; readonly color: Color }
	| ({ readonly kind: "ItemsFound" } & ColorGroup)
	| ({ readonly kind: "ItemsReceived" } & ColorGroup);

export type ProjectionFactObserver = DomainFactObserver<ProjectionFact>;
