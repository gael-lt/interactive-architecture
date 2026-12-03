import orderSource from "../../domain/coffee-shop-domain-model/Order.ts?raw";

const STATUS_CHECK = /if \(this\.status !== \w+\)/;

export const orderStatusCheck = orderSource.match(STATUS_CHECK)?.[0];
