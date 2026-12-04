import { Handle, type NodeProps, Position } from "@xyflow/react";
import type { StickyNoteNode } from "./eventStormingLayout.ts";
import styles from "./StickyNote.module.css";
import { stickyKindLabels } from "./stickyKindLabels.ts";

export function StickyNote({ data }: NodeProps<StickyNoteNode>) {
	return (
		<div className={`${styles.note} ${styles[data.kind]}`}>
			<Handle
				type="target"
				position={Position.Left}
				className={styles.handle}
			/>
			<span className={styles.kind}>{stickyKindLabels[data.kind]}: </span>
			<span className={styles.text}>{data.text}</span>
			{data.rule ? <span className={styles.rule}>{data.rule}</span> : null}
			<Handle
				type="source"
				position={Position.Right}
				className={styles.handle}
			/>
		</div>
	);
}
