import type { ReactNode } from "react";
import { findRowChange, type IdentifiedRow } from "./findRowChange.ts";
import styles from "./TableRow.module.css";

interface TableRowProps {
	readonly row: IdentifiedRow;
	readonly previousRows: readonly IdentifiedRow[] | undefined;
	readonly children: ReactNode;
}

export function TableRow({ row, previousRows, children }: TableRowProps) {
	return (
		<tr className={styles.row} data-change={findRowChange(row, previousRows)}>
			{children}
		</tr>
	);
}
