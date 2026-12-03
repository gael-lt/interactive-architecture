import { COLORS } from "../domain/shared/Color.ts";
import patternsStyles from "./Explanation.module.css";
import type { Vocabulary } from "./emphasis.tsx";

export const itemColorVocabulary: Vocabulary = Object.fromEntries(
	COLORS.map((color) => [color, patternsStyles[color]]),
);
