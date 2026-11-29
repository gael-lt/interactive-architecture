const SWITCHING_ATTRIBUTE = "themeSwitching";

type DomUpdate = () => void;

function suppressTransitionsDuring(update: DomUpdate): void {
	const root = document.documentElement;
	root.dataset[SWITCHING_ATTRIBUTE] = "true";
	update();
	window.requestAnimationFrame(() =>
		window.requestAnimationFrame(() => {
			delete root.dataset[SWITCHING_ATTRIBUTE];
		}),
	);
}

function supportsViewTransitions(): boolean {
	return typeof document.startViewTransition === "function";
}

export function runThemeSwitch(
	update: DomUpdate,
	reducedMotion: boolean,
): void {
	if (reducedMotion || !supportsViewTransitions()) {
		suppressTransitionsDuring(update);
		return;
	}

	document.startViewTransition(() => suppressTransitionsDuring(update));
}
