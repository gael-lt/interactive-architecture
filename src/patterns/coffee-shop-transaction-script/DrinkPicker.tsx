import {
	DRINKS,
	type Drink,
} from "../../domain/coffee-shop-transaction-script/Order.ts";
import styles from "./DrinkPicker.module.css";

const DRINK_ICON_PATHS: Readonly<Record<Drink, string>> = {
	espresso:
		"M7 11h8v4a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3zM15 12h1a1.5 1.5 0 0 1 0 3h-1M5 21h12M11 5v3",
	latte: "M7 3h10l-1.5 18h-7zM7.4 8h9.2M7.9 14h8.2",
	cappuccino:
		"M3 10h15v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM18 11h1a2 2 0 0 1 0 4h-2M5 21h11M4 10a3 3 0 0 1 4-3a3.5 3.5 0 0 1 5 0a3 3 0 0 1 4 3",
};

interface DrinkPickerProps {
	readonly selectedDrinks: readonly Drink[];
	readonly onChange: (drinks: readonly Drink[]) => void;
	readonly disabled: boolean;
}

export function DrinkPicker({
	selectedDrinks,
	onChange,
	disabled,
}: DrinkPickerProps) {
	return (
		<fieldset className={styles.picker} aria-label="Drinks" disabled={disabled}>
			{DRINKS.map((drink) => (
				<button
					key={drink}
					type="button"
					className={styles.drink}
					aria-pressed={selectedDrinks.includes(drink)}
					onClick={() => onChange(toggleDrink(selectedDrinks, drink))}
				>
					<svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
						<path d={DRINK_ICON_PATHS[drink]} />
					</svg>
					{drink}
				</button>
			))}
		</fieldset>
	);
}

function toggleDrink(
	drinks: readonly Drink[],
	toggledDrink: Drink,
): readonly Drink[] {
	return DRINKS.filter(
		(drink) => drinks.includes(drink) !== (drink === toggledDrink),
	);
}
