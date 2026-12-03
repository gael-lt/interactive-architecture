import markReadySource from "../../domain/coffee-shop-transaction-script/MarkReadyController.ts?raw";
import pickUpSource from "../../domain/coffee-shop-transaction-script/PickUpController.ts?raw";
import startPreparingSource from "../../domain/coffee-shop-transaction-script/StartPreparingController.ts?raw";
import { coffeeShopComponentIds } from "./types.ts";

const STATUS_CHECK = /if \(order\.status !== "[^"]+"\)/;

function extractStatusCheck(source: string): string | undefined {
	return source.match(STATUS_CHECK)?.[0];
}

export const statusChecks: Readonly<Record<string, string | undefined>> = {
	[coffeeShopComponentIds.startPreparing]:
		extractStatusCheck(startPreparingSource),
	[coffeeShopComponentIds.markReady]: extractStatusCheck(markReadySource),
	[coffeeShopComponentIds.pickUp]: extractStatusCheck(pickUpSource),
};
