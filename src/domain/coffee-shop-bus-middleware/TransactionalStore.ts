export interface TransactionalStore<Savepoint> {
	readonly id: string;
	startTransaction(): Promise<Savepoint>;
	commit(): Promise<void>;
	rollBack(savepoint: Savepoint): Promise<void>;
}
