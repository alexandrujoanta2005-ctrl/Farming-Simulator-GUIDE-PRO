import { strFromU8, unzipSync } from "fflate";

export type GarageItem = { id: string; name: string; type: string; source: "manual" | "import"; note?: string };
export type GarageProfile = { money: number | null; farmName: string | null };
export type ImportResult = GarageProfile & { items: GarageItem[] };

const KEY = "fs26-garage";
const PROFILE_KEY = "fs26-garage-profile";
export function loadGarage(): GarageItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") as GarageItem[]; } catch { return []; }
}
export function saveGarage(items: GarageItem[]) { localStorage.setItem(KEY, JSON.stringify(items)); }
export function loadGarageProfile(): GarageProfile {
  try {
    const value = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null") as Partial<GarageProfile> | null;
    return { money: typeof value?.money === "number" ? value.money : null, farmName: typeof value?.farmName === "string" ? value.farmName : null };
  } catch { return { money: null, farmName: null }; }
}
export function saveGarageProfile(profile: GarageProfile) { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); }

export type SavegameFile = { name: string; xml: string };
const SAVEGAME_FILES = new Set(["vehicles.xml", "farms.xml", "careersavegame.xml", "placeables.xml", "items.xml"]);

/** Extracts only the savegame XMLs understood by the garage from a ZIP archive. */
export function readSavegameZip(data: Uint8Array): SavegameFile[] {
  let entries: Record<string, Uint8Array>;
  try { entries = unzipSync(data); } catch { throw new Error("Arhiva ZIP nu poate fi deschisă. Alege arhiva salvării FS26."); }
  const files = Object.entries(entries).flatMap(([path, bytes]) => {
    const name = path.split("/").pop()?.toLowerCase() || "";
    return SAVEGAME_FILES.has(name) && bytes.length > 0 ? [{ name, xml: strFromU8(bytes) }] : [];
  });
  if (files.length === 0) throw new Error("În ZIP nu am găsit vehicles.xml, farms.xml sau careerSavegame.xml.");
  return files;
}

/** Reads either individual XML files or a ZIP containing the savegame folder. */
export async function readSavegameFile(file: File): Promise<SavegameFile[]> {
  if (file.size > 50 * 1024 * 1024) throw new Error("Fișierul este prea mare. Limita pentru import este 50 MB.");
  if (file.name.toLowerCase().endsWith(".zip") || file.type.includes("zip")) {
    return readSavegameZip(new Uint8Array(await file.arrayBuffer()));
  }
  return [{ name: file.name, xml: await file.text() }];
}

/** Turns "data/vehicles/fendt/vario1000/vario1000.xml" into "Fendt Vario1000". */
export function nameFromFilename(path: string): string {
  const parts = path.replace(/\\/g, "/").split("/").filter(Boolean);
  const file = (parts.pop() || "").replace(/\.xml$/i, "");
  const skip = ["vehicles", "data", "mods", "map", "xml", file.toLowerCase()];
  const brand = [...parts].reverse().find((x) => !skip.includes(x.toLowerCase()) && !x.toLowerCase().startsWith("$moddir$")) || "";
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const brandOk = !!brand;
  return [brandOk ? cap(brand) : "", cap(file.replace(/[_-]+/g, " "))].filter(Boolean).join(" ").trim();
}

/** Reads a Farming Simulator savegame XML (vehicles.xml, farms.xml, careerSavegame.xml). */
export function parseSavegame(xml: string, makeId: () => string): ImportResult {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Fișierul nu este un XML valid.");
  const items: GarageItem[] = [];
  doc.querySelectorAll("vehicle").forEach((v) => {
    const file = v.getAttribute("filename") || v.getAttribute("xmlFilename") || "";
    if (!file) return;
    items.push({ id: makeId(), name: nameFromFilename(file), type: "Vehicul", source: "import" });
  });
  doc.querySelectorAll("husbandry, placeable").forEach((p) => {
    const file = p.getAttribute("filename") || "";
    const animals = p.querySelectorAll("animal, cluster").length;
    if (animals > 0) items.push({ id: makeId(), name: nameFromFilename(file) || "Adăpost animale", type: "Animale", source: "import", note: `${animals} grupuri` });
  });
  const farm = doc.querySelector("farm");
  const moneyAttr = farm?.getAttribute("money") ?? doc.querySelector("money")?.textContent ?? null;
  const money = moneyAttr != null && !isNaN(Number(moneyAttr)) ? Math.round(Number(moneyAttr)) : null;
  const farmName = farm?.getAttribute("name") ?? doc.querySelector("savegameName")?.textContent ?? null;
  return { money, farmName, items };
}
