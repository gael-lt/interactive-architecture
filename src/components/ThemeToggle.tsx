import styles from "./ThemeToggle.module.css";
import { useTheme } from "./useTheme.ts";

const THEME_LABEL = "Synthwave";
const THEME_DESCRIPTION = "Synthwave theme with a CRT screen";

export function ThemeToggle() {
	const [theme, switchTheme] = useTheme();

	return (
		<button
			type="button"
			role="switch"
			className={styles.toggle}
			aria-checked={theme === "synthwave"}
			title={THEME_DESCRIPTION}
			onClick={switchTheme}
		>
			<svg
				className={styles.icon}
				width="14"
				height="14"
				viewBox="0 0 16 16"
				fill="none"
				aria-hidden="true"
			>
				<path
					className={styles.sun}
					d="M3 7.5a5 5 0 0 1 10 0z"
					stroke="currentColor"
					strokeWidth="1.4"
					strokeLinejoin="round"
				/>
				<line x1="1" y1="9.5" x2="15" y2="9.5" stroke="currentColor" />
				<line x1="2.5" y1="11.5" x2="13.5" y2="11.5" stroke="currentColor" />
				<line x1="4" y1="13.5" x2="12" y2="13.5" stroke="currentColor" />
			</svg>
			<span className={styles.label}>{THEME_LABEL}</span>
			<span className={styles.track} aria-hidden="true">
				<span className={styles.thumb} />
			</span>
		</button>
	);
}
