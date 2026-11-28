import { SHAPES, type Shape } from "../domain/shared/Shape.ts";
import styles from "./ShapePicker.module.css";

function ShapeIcon({ shape }: { shape: Shape }) {
	switch (shape) {
		case "square":
			return (
				<svg viewBox="0 0 12 12" className={styles.icon} aria-hidden="true">
					<rect x="1" y="1" width="10" height="10" />
				</svg>
			);
		case "triangle":
			return (
				<svg viewBox="0 0 12 12" className={styles.icon} aria-hidden="true">
					<polygon points="6,1 11,10 1,10" />
				</svg>
			);
		case "circle":
			return (
				<svg viewBox="0 0 12 12" className={styles.icon} aria-hidden="true">
					<circle cx="6" cy="6" r="5" />
				</svg>
			);
		case "star":
			return (
				<svg viewBox="0 0 12 12" className={styles.icon} aria-hidden="true">
					<polygon points="6,1 7.2,4.2 11,4.5 8,6.8 9,10.5 6,8.5 3,10.5 4,6.8 1,4.5 4.8,4.2" />
				</svg>
			);
	}
}

type ShapePickerProps = {
	value: Shape;
	onChange: (shape: Shape) => void;
	disabled?: boolean;
};

export function ShapePicker({
	value,
	onChange,
	disabled = false,
}: ShapePickerProps) {
	return (
		<div
			className={styles.picker}
			role="listbox"
			aria-label="Shape"
			aria-disabled={disabled}
		>
			{SHAPES.map((shape) => (
				<button
					key={shape}
					type="button"
					role="option"
					aria-selected={shape === value}
					data-selected={shape === value}
					data-shape={shape}
					className={styles.swatch}
					disabled={disabled}
					onClick={() => {
						if (shape !== value) {
							onChange(shape);
						}
					}}
					aria-label={shape}
				>
					<ShapeIcon shape={shape} />
				</button>
			))}
		</div>
	);
}
