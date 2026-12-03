import type { ItemId } from "../../domain/shared/ItemId.ts";
import styles from "./ClientFrame.module.css";

const ITEM_IDS: readonly ItemId[] = ["item-1", "item-2", "item-3"];

export const DEFAULT_ITEM_ID: ItemId = "item-1";

interface ItemSelectProps {
	readonly label: string;
	readonly value: ItemId;
	readonly onChange: (id: ItemId) => void;
	readonly disabled: boolean;
}

export function ItemSelect({
	label,
	value,
	onChange,
	disabled,
}: ItemSelectProps) {
	return (
		<label className={styles.selectLabel}>
			Item:
			<select
				className={styles.select}
				aria-label={label}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				disabled={disabled}
			>
				{ITEM_IDS.map((id) => (
					<option key={id} value={id}>
						{id}
					</option>
				))}
			</select>
		</label>
	);
}
