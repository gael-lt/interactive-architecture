import type { ReactNode } from "react";
import { emphasize, type Vocabulary } from "./emphasis.tsx";
import type { PatternExplanation } from "./explanationTypes.ts";

export interface SpeakingComponent {
	readonly name: string;
	readonly className: string | undefined;
}

export type ComponentCatalog = Readonly<
	Record<string, SpeakingComponent | undefined>
>;

export interface StepText {
	readonly tooltip: ReactNode;
	readonly context: string;
	readonly summary: string;
}

export function createVocabulary(
	catalog: ComponentCatalog,
	terms: Vocabulary,
): Vocabulary {
	const componentNames = Object.values(catalog).map((component) => [
		component?.name,
		component?.className,
	]);
	return { ...terms, ...Object.fromEntries(componentNames) };
}

export function getComponentName(
	catalog: ComponentCatalog,
	componentId: string,
): string {
	return catalog[componentId]?.name ?? componentId;
}

export function renderComponentName(
	catalog: ComponentCatalog,
	componentId: string,
): ReactNode {
	return (
		<span className={catalog[componentId]?.className}>
			{getComponentName(catalog, componentId)}
		</span>
	);
}

export function explainStep(
	catalog: ComponentCatalog,
	vocabulary: Vocabulary,
	speakerId: string,
	{ tooltip, context, summary }: StepText,
): PatternExplanation {
	const emphasizedTooltip = emphasize(tooltip, vocabulary);
	return {
		anchorId: speakerId,
		tooltip: emphasizedTooltip,
		detailed: (
			<>
				<p>
					{renderComponentName(catalog, speakerId)}: {emphasizedTooltip}
				</p>
				<p>{emphasize(context, vocabulary)}</p>
			</>
		),
		summary: `${getComponentName(catalog, speakerId)}: ${summary}`,
	};
}
