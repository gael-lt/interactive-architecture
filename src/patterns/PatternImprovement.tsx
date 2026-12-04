import type { Vocabulary } from "./emphasis.tsx";
import { IntroText } from "./IntroText.tsx";

interface PatternImprovementProps {
	readonly vocabulary: Vocabulary;
	readonly improvement: string;
}

export function PatternImprovement({
	vocabulary,
	improvement,
}: PatternImprovementProps) {
	return (
		<IntroText vocabulary={vocabulary}>
			<strong>What it improves:</strong> {improvement}
		</IntroText>
	);
}
