import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { emphasize } from "./emphasis.tsx";

const vocabulary = {
	bus: "bus",
	"command bus": "bus",
	client: "client",
	Order: "aggregate",
};

function emphasizedTerms(content: ReactNode): (string | null)[][] {
	const { container } = render(<p>{emphasize(content, vocabulary)}</p>);
	return [...container.querySelectorAll("span")].map((term) => [
		term.textContent,
		term.className,
	]);
}

describe("emphasize", () => {
	it("prefers the longest term and ignores the case of common words", () => {
		expect(emphasizedTerms("The Command Bus answers. Client, done.")).toEqual([
			["Command Bus", "bus"],
			["Client", "client"],
		]);
	});

	it("matches component names exactly and leaves identifiers alone", () => {
		expect(emphasizedTerms("The Order accepts order order-1.")).toEqual([
			["Order", "aggregate"],
		]);
	});

	it("reaches text inside fragments and keeps elements as they are", () => {
		const content = (
			<>
				I ask the bus. <strong>The client</strong> waits.
			</>
		);
		expect(emphasizedTerms(content)).toEqual([["bus", "bus"]]);
	});
});
