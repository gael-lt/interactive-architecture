import { Handle, Position } from "@xyflow/react";
import type { ReactNode } from "react";
import styles from "./ClientFrame.module.css";

interface ClientFrameProps {
	readonly name: string;
	readonly children: ReactNode;
}

export function ClientFrame({ name, children }: ClientFrameProps) {
	return (
		<div className={styles.node}>
			<span className={styles.typeLabel}>CLIENT</span>
			<span className={styles.name}>{name}</span>
			{children}
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
