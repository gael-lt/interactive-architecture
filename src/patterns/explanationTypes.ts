import type { ReactNode } from "react";

export interface PatternExplanation {
	readonly anchorId: string;
	readonly tooltip: ReactNode;
	readonly detailed: ReactNode;
	readonly summary: string;
}
