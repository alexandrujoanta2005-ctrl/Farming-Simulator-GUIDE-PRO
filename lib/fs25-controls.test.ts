import { describe, it, expect } from "vitest";
import { CONTROLS, fromCsv, toCsv, inCategory } from "./fs25-controls";

describe("comenzi FS25", () => {
  it("tastele din manualul oficial", () => {
    const k = (id: string) => CONTROLS.find((c) => c.id === id)?.keys.PC;
    expect(k("attach")).toBe("Q");
    expect(k("enter")).toBe("E");
    expect(k("shop")).toBe("P");
    expect(k("build")).toBe("Shift + P");
    expect(k("ai")).toBe("H");
  });
  it("id-uri unice", () => expect(new Set(CONTROLS.map((c) => c.id)).size).toBe(CONTROLS.length));
  it("CSV dus-întors păstrează tastele", () => {
    const back = fromCsv(toCsv(CONTROLS));
    expect(back.length).toBe(CONTROLS.length);
    expect(back.find((c) => c.id === "attach")?.keys.Xbox).toBe("A");
  });
  it("mouse conține plasarea în construcții", () => {
    expect(CONTROLS.filter((c) => inCategory(c, "mouse")).some((c) => c.id === "build-place")).toBe(true);
  });
});
