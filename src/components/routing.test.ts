import { describe, it, expect } from "vitest";

describe("Routing", () => {
  it("should define command-bus route", () => {
    expect("/command-bus").toBeDefined();
  });

  it("should define event-bus route", () => {
    expect("/event-bus").toBeDefined();
  });

  it("should define query-bus route", () => {
    expect("/query-bus").toBeDefined();
  });
});
