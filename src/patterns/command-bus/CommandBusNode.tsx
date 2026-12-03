import { Handle, Position } from "@xyflow/react";
import { BELOW_HANDLE_ID } from "../../visualization/componentRow.ts";
import styles from "./CommandBusNode.module.css";

export function CommandBusNode() {
	return (
		<div className={styles.node} data-node-shape="cylinder">
			<Handle type="target" position={Position.Left} style={{ left: 8 }} />
			<svg
				className={styles.cylinder}
				viewBox="0 0 200 80"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<path
					d="M 20 4 L 180 4 A 12 36 0 0 1 180 76 L 20 76 A 12 36 0 0 1 20 4 Z"
					fill="transparent"
					data-spotlight-fill
				/>
				<path d="M 20 4 A 12 36 0 0 0 20 76" className={styles.cap} />
				<line x1="20" y1="4" x2="180" y2="4" className={styles.side} />
				<line x1="20" y1="76" x2="180" y2="76" className={styles.side} />
				<ellipse cx="180" cy="40" rx="12" ry="36" className={styles.cap} />
			</svg>
			<div className={styles.label}>
				<span className={styles.typeLabel}>COMMAND BUS</span>
				<span className={styles.name}>CommandBus</span>
			</div>
			<Handle type="source" position={Position.Right} style={{ right: 8 }} />
			<Handle
				id={BELOW_HANDLE_ID}
				type="source"
				position={Position.Bottom}
				style={{ bottom: 4 }}
			/>
		</div>
	);
}
