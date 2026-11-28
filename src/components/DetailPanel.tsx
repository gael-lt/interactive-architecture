import type { ReactNode } from "react";
import styles from "./DetailPanel.module.css";
import { EventHistory, type EventHistoryEntry } from "./EventHistory.tsx";

interface DetailPanelProps {
	readonly collapsed: boolean;
	readonly onToggle: () => void;
	readonly intro: ReactNode;
	readonly explanation?: ReactNode;
	readonly history: readonly EventHistoryEntry[];
}

export function DetailPanel({
	collapsed,
	onToggle,
	intro,
	explanation,
	history,
}: DetailPanelProps) {
	const panelClassName = collapsed
		? `${styles.panel} ${styles.panelCollapsed}`
		: styles.panel;
	const contentClassName = collapsed
		? `${styles.content} ${styles.contentHidden}`
		: styles.content;

	return (
		<aside
			className={panelClassName}
			aria-label={explanation ? "Step details" : "About the pattern"}
		>
			<button
				type="button"
				className={styles.toggle}
				onClick={onToggle}
				aria-label={
					collapsed ? "Expand details panel" : "Collapse details panel"
				}
			>
				{collapsed ? "◂" : "▸"}
			</button>
			<div className={contentClassName}>
				{explanation ? (
					<div role="status" aria-live="polite" aria-atomic="true">
						{explanation}
					</div>
				) : (
					intro
				)}
				<EventHistory entries={history} />
			</div>
		</aside>
	);
}
