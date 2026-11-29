import { describe, it, expect } from "vitest";
import { strToU8, zipSync } from "fflate";
import { parseSavegame, nameFromFilename, readSavegameZip } from "./garage";
let n = 0; const id = () => String(++n);
describe("savegame import", () => {
  it("reads vehicles and money", () => {
    const r = parseSavegame(`<x><farms><farm name="Ferma Alex" money="125000.4"/></farms><vehicles><vehicle filename="data/vehicles/fendt/vario1000.xml"/><vehicle filename="data/vehicles/claas/lexion/lexion.xml"/></vehicles></x>`, id);
    expect(r.items).toHaveLength(2);
    expect(r.items[0]!.name).toBe("Fendt Vario1000");
    expect(r.money).toBe(125000);
    expect(r.farmName).toBe("Ferma Alex");
  });
  it("keeps real map vehicle names free of generic Xml prefixes", () => {
    expect(nameFromFilename("$moddir$FS22_BackRoadsCounty/map/xml/Vehicles/axialFlow150.xml")).toBe("AxialFlow150");
    expect(nameFromFilename("$moddir$FS22_36ftLowLoader/36FT_Low_Loader.xml")).toBe("36FT Low Loader");
  });
  it("rounds the real farm balance for display", () => {
    const r = parseSavegame(`<farms><farm name="HENNESSEY ACRES" money="46198.570313"/></farms>`, id);
    expect(r.money).toBe(46199);
    expect(r.farmName).toBe("HENNESSEY ACRES");
  });
  it("reads vehicles and farm money from a ZIP savegame folder", () => {
    const archive = zipSync({
      "savegame1/vehicles.xml": strToU8(`<vehicles><vehicle filename="data/vehicles/fendt/vario1000.xml"/></vehicles>`),
      "savegame1/farms.xml": strToU8(`<farms><farm name="Ferma ZIP" money="78000"/></farms>`),
      "savegame1/readme.txt": strToU8("ignored"),
    });
    const files = readSavegameZip(archive);
    expect(files.map((file) => file.name)).toEqual(["vehicles.xml", "farms.xml"]);
    const results = files.map((file) => parseSavegame(file.xml, id));
    expect(results.flatMap((result) => result.items)).toHaveLength(1);
    expect(results.find((result) => result.money !== null)?.money).toBe(78000);
  });
  it("rejects a ZIP without supported savegame files", () => {
    expect(() => readSavegameZip(zipSync({ "readme.txt": strToU8("no save") }))).toThrow("vehicles.xml");
  });
  it("rejects invalid xml", () => { expect(() => parseSavegame("<a>", id)).toThrow(); });
});
