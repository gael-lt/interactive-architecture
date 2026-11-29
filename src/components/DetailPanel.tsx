import type { ReactNode } from "react";
import styles from "./DetailPanel.module.css";

interface DetailPanelProps {
	readonly collapsed: boolean;
	readonly onToggle: () => void;
	readonly intro: ReactNode;
	readonly explanation?: ReactNode;
}

export function DetailPanel({
	collapsed,
	onToggle,
	intro,
	explanation,
}: DetailPanelProps) {
	const panelClassName = collapsed
		? `${styles.panel} ${styles.panelCollapsed}`
		: styles.panel;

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
				<span className={styles.toggleGlyph} aria-hidden="true">
					▸
				</span>
			</button>
			<div className={styles.content}>
				{explanation ? (
					<div role="status" aria-live="polite" aria-atomic="true">
						{explanation}
					</div>
				) : (
					intro
				)}
			</div>
		</aside>
	);
}
