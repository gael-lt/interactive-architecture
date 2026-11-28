/* biome-ignore-all lint/a11y/useSemanticElements: The non-form explanation tooltip is intentionally exposed as a labelled group. */
import { useReactFlow, useStore } from "@xyflow/react";
import type { ReactNode } from "react";
import type { SemanticEvent } from "../simulation/types.ts";
import styles from "./ExplainTooltip.module.css";
import { useAnchorTravel } from "./useAnchorTravel.ts";

interface ExplainTooltipProps {
	readonly event: SemanticEvent;
	readonly anchorId: string;
	readonly content: ReactNode;
	readonly isTerminalStep: boolean;
	readonly disabled: boolean;
	readonly onStep: () => void;
}

export function ExplainTooltip({
	event,
	anchorId,
	content,
	isTerminalStep,
	disabled,
	onStep,
}: ExplainTooltipProps) {
	const reactFlow = useReactFlow();
	const transform = useStore((store) => store.transform);
	const { traveling, onTravelSettled } = useAnchorTravel(anchorId);
	const node = reactFlow.getNode(anchorId);

	if (!node) {
		return null;
	}

	const width = node.measured?.width ?? node.width ?? 0;
	const [panX, panY, zoom] = transform;
	const screenX = panX + (node.position.x + width / 2) * zoom;
	const screenY = panY + node.position.y * zoom;

	return (
		<div
			className={styles.tooltip}
			style={{
				translate: `calc(${screenX}px - 50%) calc(${screenY}px - 100% - var(--tooltip-gap))`,
			}}
			role="group"
			aria-label="Current step explanation"
			data-event-id={event.id}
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
