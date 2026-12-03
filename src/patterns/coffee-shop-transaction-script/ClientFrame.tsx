import { Handle, Position } from "@xyflow/react";
import type { ReactNode } from "react";
import type { ScriptResult } from "../../domain/coffee-shop-transaction-script/types.ts";
import styles from "./ClientFrame.module.css";
import { describeResult } from "./coffeeShopResult.ts";

export type ClientNodeData = {
	disabled: boolean;
	result: ScriptResult | null;
};

interface ClientFrameProps {
	readonly name: string;
	readonly result: ScriptResult | null;
	readonly children: ReactNode;
}

export function ClientFrame({ name, result, children }: ClientFrameProps) {
	return (
		<div className={styles.node}>
			<span className={styles.typeLabel}>CLIENT</span>
			<span className={styles.name}>{name}</span>
			{children}
			{result ? (
				<span className={styles.result}>{describeResult(result)}</span>
			) : null}
			<Handle type="source" position={Position.Right} />
		</div>
	);
}
