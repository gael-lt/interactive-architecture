import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ItemRepository } from "./ItemRepository.ts";
import type { Item, RepositoryFact, RepositoryFactObserver } from "./types.ts";

export class ReadItemClient extends ObservedComponent<RepositoryFact> {
	private readonly items: ItemRepository;

	public constructor(
		items: ItemRepository,
		observe: RepositoryFactObserver = () => {},
	) {
		super("ReadItemClient", observe);
		this.items = items;
	}

	public async readItem(id: ItemId): Promise<Item | undefined> {
		this.emit({
			kind: "RequestSent",
			clientId: this.id,
			request: `for ${id}`,
		});
		const item = await this.items.get(id);
		this.emit({ kind: "ItemReceived", item });
		return item;
	}
}
