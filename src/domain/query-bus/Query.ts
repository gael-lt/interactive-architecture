export abstract class Query<ResultType = unknown> {
	public abstract readonly type: string;
	declare public readonly resultType: ResultType;
}
