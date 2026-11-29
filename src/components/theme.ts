export const THEMES = ["blueprint", "synthwave"] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "blueprint";

const THEME_STORAGE_KEY = "interactive-architecture:theme";

const BROWSER_CHROME_COLORS: Record<Theme, string> = {
	blueprint: "#fbefe4",
	synthwave: "#1a0b2e",
};

export function isTheme(value: unknown): value is Theme {
	return THEMES.some((theme) => theme === value);
}

export function toggleTheme(theme: Theme): Theme {
	return theme === "synthwave" ? "blueprint" : "synthwave";
}

export function browserChromeColor(theme: Theme): string {
	return BROWSER_CHROME_COLORS[theme];
}

export function readStoredTheme(): Theme {
	try {
		const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
		return isTheme(storedTheme) ? storedTheme : DEFAULT_THEME;
	} catch {
		return DEFAULT_THEME;
	}
}

export function storeTheme(theme: Theme): void {
	try {
		window.localStorage.setItem(THEME_STORAGE_KEY, theme);
	} catch {
		return;
	}
}

function updateBrowserChromeColor(theme: Theme): void {
	document
		.querySelector('meta[name="theme-color"]')
		?.setAttribute("content", browserChromeColor(theme));
}

export function applyTheme(theme: Theme): void {
	document.documentElement.dataset.theme = theme;
	updateBrowserChromeColor(theme);
}
