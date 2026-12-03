import itemSource from "../../domain/domain-model/Item.ts?raw";

const ITEM_RULE = /if \(next\.shape .+\)(?= \{)/;

export const itemRule = itemSource.match(ITEM_RULE)?.[0];
