import { describe, expect, it } from "vitest";
import { FS22_CONTROLS, FS26_CONTROLS, GAME_CONTROLS, controlsStorageKey } from "./game-controls";
import { fromCsv, toCsv } from "./fs25-controls";

describe("comenzi din manualele oficiale", () => {
  it("FS22 are tastele oficiale, nu un catalog FS25 redenumit", () => {
    expect(FS22_CONTROLS.find((c) => c.id === "attach")?.keys).toEqual({ PC: "Q", Xbox: "A", PlayStation: "Cross (✕)" });
    expect(FS22_CONTROLS.find((c) => c.id === "build")?.keys.PC).toBe("Shift + P");
    expect(FS22_CONTROLS.find((c) => c.id === "menu-confirm")?.keys.PC).toBe("Enter / Click / Dublu click");
    expect(FS22_CONTROLS.find((c) => c.id === "ai")?.keys.PC).toBe("H");
    expect(FS22_CONTROLS.every((c) => c.source === "manual")).toBe(true);
    expect(FS22_CONTROLS.find((c) => c.id === "engine")).toBeUndefined();
  });
  it("FS26 păstrează comenzile tactile documentate fără taste de PC sau butoane Switch presupuse", () => {
    expect(FS26_CONTROLS).toHaveLength(13);
    expect(FS26_CONTROLS.find((c) => c.id === "attach")?.keys).toEqual({ iOS: "Butonul de atașare / detașare", Android: "Butonul de atașare / detașare" });
    expect(FS26_CONTROLS.every((c) => !c.keys.PC && !c.keys.Xbox && !c.keys.PlayStation && !c.keys["Nintendo Switch"])).toBe(true);
    expect(GAME_CONTROLS.FS26.platforms).toEqual(["iOS", "Android", "Nintendo Switch"]);
  });
  it("favoritele și tastele personale sunt separate pe joc și păstrează cheia FS25", () => {
    expect(controlsStorageKey("FS25")).toBe("fsgp-fs25-controls");
    expect(controlsStorageKey("FS22")).toBe("fsgp-fs22-controls");
    expect(controlsStorageKey("FS26")).toBe("fsgp-fs26-controls");
  });
  it("exportul CSV păstrează comenzile tactile la import", () => {
    const back = fromCsv(toCsv(FS26_CONTROLS));
    expect(back.find((c) => c.id === "attach")?.keys.iOS).toBe("Butonul de atașare / detașare");
    expect(back.find((c) => c.id === "attach")?.keys.Android).toBe("Butonul de atașare / detașare");
  });
});