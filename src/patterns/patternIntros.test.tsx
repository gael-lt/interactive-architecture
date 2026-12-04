import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { patternRegistry } from "./registry.ts";

const introModules = import.meta.glob<Record<string, ReactNode>>(
	"./*/*Intro.tsx",
	{ eager: true },
);

const intros = Object.entries(introModules).flatMap(([path, module]) =>
	Object.values(module).map((intro) => [path, intro] as const),
);

const sectionTitles = [
	"What you gain",
	"What you lose",
	"Use it when",
	"Avoid it when",
	"Sources",
];

describe("pattern intros", () => {
	afterEach(cleanup);

	it("exist for every registered page", () => {
		expect(intros).toHaveLength(patternRegistry.length);
	});

	it.each(intros)("%s explains what the pattern improves", (_, intro) => {
		render(<MemoryRouter>{intro}</MemoryRouter>);

		expect(screen.getByText("What it improves:")).toBeInTheDocument();
	});

	it.each(intros)("%s explains its trade-offs", (_, intro) => {
		render(<MemoryRouter>{intro}</MemoryRouter>);

		const titles = screen
			.getAllByRole("heading", { level: 3 })
			.map((heading) => heading.textContent);
		expect(titles).toEqual(sectionTitles);
	});
});
