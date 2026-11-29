import { describe, expect, it } from "vitest";
import { GAME_ANIMALS, modHubUrl } from "./game-animals";

describe("animale și ModHub", () => {
  it("fiecare joc are animale", () => {
    expect(GAME_ANIMALS.FS22.length).toBeGreaterThan(0);
    expect(GAME_ANIMALS.FS25.length).toBeGreaterThan(0);
    expect(GAME_ANIMALS.FS26.length).toBe(6);
  });
  it("fiecare animal are poză", () => {
    for (const list of Object.values(GAME_ANIMALS)) for (const a of list) expect(a.image).toMatch(/^https:\/\//);
  });
  it("căutarea ModHub merge pe titlul corect", () => {
    expect(modHubUrl("FS25", "john deere")).toContain("title=fs2025&filter=latest&searchMod=john%20deere");
    expect(modHubUrl("FS22", "")).toContain("title=fs2022");
  });
  it("FS26 Mobile nu are ModHub", () => {
    expect(modHubUrl("FS26", "x")).toBeNull();
  });
});
