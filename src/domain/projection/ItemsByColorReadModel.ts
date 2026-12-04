import type { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type {
	ColorGroup,
	ProjectionFact,
	ProjectionFactObserver,
} from "./types.ts";

export class ItemsByColorReadModel extends ObservedComponent<ProjectionFact> {
	private groups: readonly ColorGroup[];

	public constructor(
		seedGroups: readonly ColorGroup[] = [],
		observe: ProjectionFactObserver = () => {},
	) {
		super("ItemsByColorReadModel", observe);
		this.groups = seedGroups;
	}

	public moveItem(event: ColorHasChanged): Promise<void> {
		this.groups = moveToColor(this.groups, event);
		this.emit({ kind: "ItemMoved", event, groups: this.groups });
		return Promise.resolve();
	}

	public findItems(color: Color): Promise<readonly ItemId[]> {
		const group = this.groups.find((candidate) => candidate.color === color);
		const itemIds = group?.itemIds ?? [];
		this.emit({ kind: "ItemsFound", color, itemIds });
		return Promise.resolve(itemIds);
	}

	public captureGroups(): readonly ColorGroup[] {
		return this.groups;
	}
}

function moveToColor(
	groups: readonly ColorGroup[],
	{ id, color }: ColorHasChanged,
): readonly ColorGroup[] {
	const itemIdsByColor = new Map(
		groups.map((group) => [
			group.color,
			group.itemIds.filter((itemId) => itemId !== id),
		]),
	);
	itemIdsByColor.set(color, [...(itemIdsByColor.get(color) ?? []), id]);
	return Array.from(itemIdsByColor, ([groupColor, itemIds]) => ({
		color: groupColor,
		itemIds,
	})).filter((group) => group.itemIds.length > 0);
}
