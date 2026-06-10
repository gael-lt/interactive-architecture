import {Query} from "./Query.ts";

export interface QueryHandler<QueryType extends Query, ResultType> {

    shouldHandle(query: QueryType): boolean

    handle(query: QueryType): Promise<ResultType>
}
