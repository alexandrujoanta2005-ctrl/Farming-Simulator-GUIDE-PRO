import { describe, expect, it } from "vitest";
import entries from "./fs22-catalog.json";

const machines = entries.filter((entry) => entry.category !== "dlc");
const base = machines.filter((entry) => entry.attributes.dlc === "Joc de bază");
const dlcMachines = machines.filter((entry) => entry.attributes.dlc !== "Joc de bază");
const dlcs = entries.filter((entry) => entry.category === "dlc");

describe("catalogul oficial FS22", () => {
  it("conține jocul de bază, utilajele DLC și cele 24 de pagini DLC", () => {
    expect(base).toHaveLength(548);
    expect(dlcMachines).toHaveLength(295);
    expect(dlcs).toHaveLength(24);
  });

  it("nu folosește surse sau versiuni ale altor jocuri", () => {
    for (const entry of entries) {
      expect(entry.summary).toMatch(/FS22|Farming Simulator 22/);
      expect(entry.attributes["Sursă utilaj"] ?? entry.attributes.link_oficial).toMatch(/Farming_Simulator_22|fs22/);
    }
  });

  it("nu are duplicate în jocul de bază sau între pachetele DLC", () => {
    const unique = (rows: typeof entries) => new Set(rows.map((entry) => entry.title.trim().toLocaleLowerCase())).size;
    expect(unique(base)).toBe(base.length);
    expect(unique(dlcMachines)).toBe(dlcMachines.length);
    expect(unique(dlcs)).toBe(dlcs.length);
  });

  it("are o fotografie pentru fiecare utilaj și pachet", () => {
    expect(entries.filter((entry) => !entry.image_url)).toEqual([]);
  });

  it("nu include numele fișierului foto în denumirea utilajului", () => {
    expect(entries.filter((entry) => entry.title.startsWith("File:"))).toEqual([]);
    expect(entries.filter((entry) => entry.brand.startsWith("File:"))).toEqual([]);
  });

});
