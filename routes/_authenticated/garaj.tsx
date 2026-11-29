import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadGarage, loadGarageProfile, parseSavegame, readSavegameFile, saveGarage, saveGarageProfile, type GarageItem, type GarageProfile } from "@/lib/garage";

export const Route = createFileRoute("/_authenticated/garaj")({
  head: () => ({ meta: [
    { title: "Garajul meu FS26 – FS GUIDE PRO" },
    { name: "description", content: "Ține evidența utilajelor și animalelor tale din Farming Simulator 26 și importă salvarea jocului." },
    { property: "og:title", content: "Garajul meu FS26" },
    { property: "og:description", content: "Utilajele tale din FS26, adăugate manual sau din fișierul de salvare." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: GaragePage,
});

const TYPES = ["Tractor", "Combină", "Remorcă", "Utilaj", "Vehicul", "Animale", "Clădire", "Altele"];

function GaragePage() {
  const [items, setItems] = useState<GarageItem[]>([]);
  const [profile, setProfile] = useState<GarageProfile>({ money: null, farmName: null });
  const [name, setName] = useState("");
  const [type, setType] = useState("Tractor");
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const storedItems = loadGarage();
    const storedProfile = loadGarageProfile();
    setItems(storedItems);
    setProfile(storedProfile);
    setSaved(storedItems.length > 0 || storedProfile.money !== null || !!storedProfile.farmName);
  }, []);
  const showStorageError = () => setError("Telefonul nu a permis salvarea. Eliberează spațiu sau dezactivează modul privat, apoi încearcă din nou.");
  const update = (next: GarageItem[]) => {
    try { saveGarage(next); setItems(next); setSaved(true); return true; }
    catch { showStorageError(); return false; }
  };
  const updateProfile = (next: GarageProfile) => {
    try { saveGarageProfile(next); setProfile(next); setSaved(true); return true; }
    catch { showStorageError(); return false; }
  };

  const add = () => {
    if (!name.trim()) return;
    if (update([{ id: crypto.randomUUID(), name: name.trim(), type, source: "manual" }, ...items])) setName("");
  };

  const onFiles = async (files: FileList | null) => {
    setError(null); setInfo(null);
    if (!files?.length) return;
    setImporting(true);
    try {
      const results = [];
      for (const file of Array.from(files)) {
        const savegameFiles = await readSavegameFile(file);
        for (const savegame of savegameFiles) results.push({ name: savegame.name, ...parseSavegame(savegame.xml, () => crypto.randomUUID()) });
      }
      const importedItems = results.flatMap((r) => r.items);
      const farmResult = results.find((r) => r.name === "farms.xml" && (r.money !== null || r.farmName))
        ?? results.find((r) => r.money !== null || r.farmName);
      const importedMoney = farmResult?.money;
      const importedFarmName = farmResult?.farmName;
      if (importedItems.length === 0 && importedMoney == null) throw new Error("Nu am găsit utilaje sau bani în aceste fișiere. Încearcă vehicles.xml și farms.xml sau arhiva ZIP a salvării.");
      if (importedItems.length > 0 && !update([...importedItems, ...items])) return;
      if (importedMoney != null || importedFarmName) {
        if (!updateProfile({ money: importedMoney ?? profile.money, farmName: importedFarmName ?? profile.farmName })) return;
      }
      setInfo([importedItems.length > 0 && `${importedItems.length} elemente importate`, importedMoney != null && "Banii fermei au fost actualizați", "Totul este salvat pe telefon"].filter(Boolean).join(" • "));
    } catch (e) { setError(e instanceof Error ? e.message : "Importul a eșuat."); }
    finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
      if (zipRef.current) zipRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <Link to="/toate" className="text-sm text-muted-foreground hover:text-primary">← Toate Farming-urile</Link>
      <h1 className="text-3xl font-bold">📱 Garajul meu FS26</h1>
      <p className="text-muted-foreground">Telefonul nu permite aplicațiilor să citească direct jocul, așa că poți adăuga utilajele manual, din fișierele telefonului sau din arhiva ZIP a salvării.</p>

      <div className="farm-card space-y-3 p-4">
        <h2 className="font-bold text-primary">➕ Adaugă manual</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex: Fendt 1050 Vario" onKeyDown={(e) => e.key === "Enter" && add()} />
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <Button type="button" onClick={add} className="btn-3d">Adaugă</Button>
        </div>
      </div>

      <div className="farm-card space-y-3 p-4">
        <h2 className="font-bold text-primary">📂 Importă salvarea jocului</h2>
        <input ref={fileRef} type="file" multiple accept=".xml,text/xml,application/xml" className="hidden" onChange={(e) => onFiles(e.target.files)} />
        <input ref={zipRef} type="file" accept=".zip,application/zip,application/x-zip-compressed" className="hidden" onChange={(e) => onFiles(e.target.files)} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="outline" disabled={importing} onClick={() => fileRef.current?.click()}>📱 Din galerie / fișiere</Button>
          <Button type="button" variant="outline" disabled={importing} onClick={() => zipRef.current?.click()}>🗜️ Importă arhivă ZIP</Button>
        </div>
        <p className="text-xs text-muted-foreground">Din galerie poți alege vehicles.xml și farms.xml împreună. ZIP-ul poate conține întreg dosarul salvării; aplicația ia singur fișierele necesare.</p>
        {importing && <p role="status" className="text-sm text-muted-foreground">Se citește salvarea…</p>}
        {saved && !importing && <p role="status" className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm font-semibold text-primary">✓ Salvat pe acest telefon. Datele rămân și după ce închizi pagina.</p>}
        {(profile.farmName || profile.money !== null) && (
          <div aria-label="Datele fermei importate" className="rounded-lg border border-primary/40 bg-primary/10 p-3">
            {profile.farmName && <p className="text-sm font-semibold">Ferma: {profile.farmName}</p>}
            {profile.money !== null && <p className="mt-1 text-xl font-bold text-primary">Bani: {profile.money.toLocaleString("ro-RO")} €</p>}
          </div>
        )}
        {info && <p className="text-sm text-primary">{info}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Ce am în fermă ({items.length})</h2>
        {items.length > 0 && <Button type="button" variant="ghost" size="sm" onClick={() => confirm("Ștergi tot garajul?") && update([])}>Golește</Button>}
      </div>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">Garajul este gol.</p> : (
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((it) => (
            <div key={it.id} className="farm-card flex items-center justify-between gap-2 p-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{it.name}</p>
                <p className="text-xs text-muted-foreground">{it.type}{it.note ? ` • ${it.note}` : ""} • {it.source === "import" ? "importat" : "adăugat de tine"}</p>
              </div>
              <Button type="button" variant="ghost" size="sm" aria-label={`Șterge ${it.name}`} onClick={() => update(items.filter((x) => x.id !== it.id))}>✕</Button>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">Garajul se salvează doar pe acest dispozitiv.</p>
    </div>
  );
}
