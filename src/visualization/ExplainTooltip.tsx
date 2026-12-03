/* biome-ignore-all lint/a11y/useSemanticElements: The non-form explanation tooltip is intentionally exposed as a labelled group. */
import { useReactFlow, useStore } from "@xyflow/react";
import type { ReactNode } from "react";
import type { SemanticEvent } from "../simulation/types.ts";
import styles from "./ExplainTooltip.module.css";
import { useAnchorTravel } from "./useAnchorTravel.ts";

const MINIMUM_SPACE_ABOVE = 160;

interface ExplainTooltipProps {
	readonly event: SemanticEvent;
	readonly anchorId: string;
	readonly prefersBelow: boolean;
	readonly content: ReactNode;
	readonly isTerminalStep: boolean;
	readonly disabled: boolean;
	readonly canStepBack: boolean;
	readonly onStep: () => void;
	readonly onStepBack: () => void;
}

export function ExplainTooltip({
	event,
	anchorId,
	prefersBelow,
	content,
	isTerminalStep,
	disabled,
	canStepBack,
	onStep,
	onStepBack,
}: ExplainTooltipProps) {
	const reactFlow = useReactFlow();
	const transform = useStore((store) => store.transform);
	const paneWidth = useStore((store) => store.width);
	const { traveling, onTravelSettled } = useAnchorTravel(anchorId);
	const node = reactFlow.getNode(anchorId);

	if (!node) {
		return null;
	}

	const width = node.measured?.width ?? node.width ?? 0;
	const [panX, panY, zoom] = transform;
	const screenX = panX + (node.position.x + width / 2) * zoom;
	const height = node.measured?.height ?? node.height ?? 0;
	const screenTop = panY + node.position.y * zoom;
	const screenBottom = screenTop + height * zoom;
	const placement =
		prefersBelow || screenTop < MINIMUM_SPACE_ABOVE ? "below" : "above";
	const horizontalOffset = `clamp(var(--tooltip-margin), calc(${screenX}px - 50%), calc(${paneWidth}px - 100% - var(--tooltip-margin)))`;
	const verticalOffset =
		placement === "below"
			? `calc(${screenBottom}px + var(--tooltip-gap))`
			: `calc(${screenTop}px - 100% - var(--tooltip-gap))`;

	return (
		<div
			className={styles.tooltip}
			style={{
				translate: `${horizontalOffset} ${verticalOffset}`,
			}}
			role="group"
			aria-label="Current step explanation"
			data-event-id={event.id}
			data-placement={placement}
			data-traveling={traveling}
			onTransitionEnd={onTravelSettled}
			onTransitionCancel={onTravelSettled}
		>
			<span key={event.id} className={styles.content}>
				{content}
			</span>
			<div className={styles.footer}>
				<button
					type="button"
					className={styles.button}
					onClick={onStepBack}
					disabled={!canStepBack}
				>
					← Previous
				</button>
				<button
					type="button"
					className={styles.button}
					onClick={onStep}
					disabled={disabled}
				>
					{isTerminalStep ? "End" : "Next →"}
				</button>
			</div>
			<span className={styles.arrow} aria-hidden="true" />
		</div>
	);
}
