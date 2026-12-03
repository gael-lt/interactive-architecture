import type { ReactNode } from "react";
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
	speakerId: string,
	{ tooltip, context, summary }: StepText,
): PatternExplanation {
	return {
		anchorId: speakerId,
		tooltip,
		detailed: (
			<>
				<p>
					{renderComponentName(catalog, speakerId)}: {tooltip}
				</p>
				<p>{context}</p>
			</>
		),
		summary: `${getComponentName(catalog, speakerId)}: ${summary}`,
	};
}
