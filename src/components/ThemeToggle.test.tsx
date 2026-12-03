import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "./ThemeToggle";
import { readStoredTheme, toggleTheme } from "./theme.ts";

const TOGGLE_NAME = "Synthwave";

function createMemoryStorage(): Pick<Storage, "getItem" | "setItem"> {
	const entries = new Map<string, string>();
	return {
		getItem: (key) => entries.get(key) ?? null,
		setItem: (key, value) => {
			entries.set(key, value);
		},
	};
}

describe("ThemeToggle", () => {
	beforeEach(() => {
		vi.stubGlobal("localStorage", createMemoryStorage());
	});

	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		delete document.documentElement.dataset.theme;
	});

	it("starts on the blueprint theme", () => {
		render(<ThemeToggle />);

		expect(screen.getByRole("switch", { name: TOGGLE_NAME })).toHaveAttribute(
			"aria-checked",
			"false",
		);
		expect(document.documentElement.dataset.theme).toBe("blueprint");
	});

	it("switches to synthwave and remembers the choice", async () => {
		const user = userEvent.setup();
		render(<ThemeToggle />);

		await user.click(screen.getByRole("switch", { name: TOGGLE_NAME }));

		expect(screen.getByRole("switch", { name: TOGGLE_NAME })).toHaveAttribute(
			"aria-checked",
			"true",
		);
		expect(document.documentElement.dataset.theme).toBe("synthwave");
		expect(readStoredTheme()).toBe("synthwave");
	});

	it("toggles between the two themes", () => {
		expect(toggleTheme("blueprint")).toBe("synthwave");
		expect(toggleTheme("synthwave")).toBe("blueprint");
	});
});
