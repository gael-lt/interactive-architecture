import type { ReactNode } from "react";
import { emphasize, type Vocabulary } from "./emphasis.tsx";
import styles from "./PatternIntro.module.css";

interface IntroTextProps {
	readonly vocabulary: Vocabulary;
	readonly children: ReactNode;
}

export function IntroText({ vocabulary, children }: IntroTextProps) {
	return <p className={styles.body}>{emphasize(children, vocabulary)}</p>;
}
