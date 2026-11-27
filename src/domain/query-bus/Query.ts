export abstract class Query<ResultType = unknown> {
  public abstract readonly type: string
  public declare readonly resultType: ResultType
}
