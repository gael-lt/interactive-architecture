import type { OrderRepository } from "./OrderRepository.ts";

export type Orders = Pick<
	OrderRepository,
	"id" | "nextOrderId" | "get" | "save"
>;
