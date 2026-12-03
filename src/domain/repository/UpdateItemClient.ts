import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ItemRepository } from "./ItemRepository.ts";
import type { Item, RepositoryFact, RepositoryFactObserver } from "./types.ts";

export class UpdateItemClient extends ObservedComponent<RepositoryFact> {
	private readonly items: ItemRepository;

	public constructor(
		items: ItemRepository,
		observe: RepositoryFactObserver = () => {},
	) {
		super("UpdateItemClient", observe);
		this.items = items;
	}

	public async updateItem(item: Item): Promise<void> {
		this.emit({
			kind: "RequestSent",
			clientId: this.id,
			request: `to save ${item.id} as a ${item.color} ${item.shape}`,
		});
		await this.items.save(item);
		this.emit({ kind: "SaveConfirmed", id: item.id });
	}
}
