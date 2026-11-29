import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import {
	applyTheme,
	readStoredTheme,
	storeTheme,
	type Theme,
	toggleTheme,
} from "./theme.ts";
import { runThemeSwitch } from "./themeSwitch.ts";
import { useReducedMotion } from "./useReducedMotion.ts";

export function useTheme(): [Theme, () => void] {
	const [theme, setTheme] = useState<Theme>(readStoredTheme);
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		applyTheme(theme);
		storeTheme(theme);
	}, [theme]);

	const switchTheme = useCallback(() => {
		const nextTheme = toggleTheme(theme);
		runThemeSwitch(() => {
			applyTheme(nextTheme);
			flushSync(() => setTheme(nextTheme));
		}, reducedMotion);
	}, [theme, reducedMotion]);

	return [theme, switchTheme];
}
