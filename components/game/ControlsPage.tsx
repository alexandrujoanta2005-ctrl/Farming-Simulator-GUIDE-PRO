import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { controlsStorageKey, type ControlsConfig } from "@/lib/game-controls";
import { CATEGORIES, fromCsv, inCategory, matches, toCsv, type Control, type Platform } from "@/lib/fs25-controls";

type Store = { fav: string[]; history: string[]; overrides: Record<string, Partial<Record<Platform, string>>>; custom: Control[] };
const empty: Store = { fav: [], history: [], overrides: {}, custom: [] };

function load(key: string): Store {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(key) ?? "{}") }; } catch { return empty; }
}

function Keys({ value }: { value?: string | undefined }) {
  if (!value) return <span className="text-xs text-muted-foreground">—</span>;
  return <span className="flex flex-wrap gap-1">{value.split(/\s*([+/,])\s*/).map((p, i) =>
    /^[+/,]$/.test(p) ? <span key={i} className="text-muted-foreground">{p}</span>
      : <kbd key={i} className="rounded-md border border-primary/50 bg-background/70 px-2 py-0.5 font-mono text-xs font-bold text-primary shadow-sm">{p}</kbd>)}</span>;
}

export function ControlsPage({ config }: { config: ControlsConfig }) {
  const { game, controls, platforms, intro, sources } = config;
  const KEY = controlsStorageKey(game);
  const [store, setStore] = useState<Store>(empty);
  const [ready, setReady] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("toate");
  const [veh, setVeh] = useState("toate");
  const [platform, setPlatform] = useState<Platform>(platforms[0] ?? "PC");
  const [onlyFav, setOnlyFav] = useState(false);
  const [limit, setLimit] = useState(30);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [newCmd, setNewCmd] = useState({ action: "", key: "", description: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setStore(load(KEY)); setReady(true); }, [KEY]);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(store)); }, [store, ready, KEY]);

  const all = useMemo(() => [...controls, ...store.custom].map((c) => ({ ...c, keys: { ...c.keys, ...store.overrides[c.id] } })), [store, controls]);
  const unsupported = game === "FS26" && platform === "Nintendo Switch";
  const list = all.filter((c) => (!unsupported || c.custom) && (cat === "toate" || inCategory(c, cat)) && (veh === "toate" || c.vehicles.includes(veh as never) || c.vehicles.includes("toate")) && (!onlyFav || store.fav.includes(c.id)) && matches(c, q));
  const recent = store.history.map((id) => all.find((c) => c.id === id)).filter(Boolean) as Control[];

  const view = (id: string) => setStore((s) => ({ ...s, history: [id, ...s.history.filter((x) => x !== id)].slice(0, 10) }));
  const toggleFav = (id: string) => setStore((s) => ({ ...s, fav: s.fav.includes(id) ? s.fav.filter((x) => x !== id) : [...s.fav, id] }));
  const saveKey = (id: string) => { setStore((s) => ({ ...s, overrides: { ...s.overrides, [id]: { ...s.overrides[id], [platform]: draft.trim() } } })); setEditing(null); toast.success("Tasta ta a fost salvată pe acest dispozitiv"); };
  const resetOne = (id: string) => setStore((s) => { const o = { ...s.overrides }; delete o[id]; return { ...s, overrides: o }; });
  const resetAll = () => { if (confirm("Revii la comenzile implicite? Tastele și comenzile tale se șterg.")) { setStore((s) => ({ ...s, overrides: {}, custom: [] })); toast.success("Ai revenit la comenzile implicite"); } };
  const addCustom = () => {
    if (!newCmd.action.trim() || !newCmd.key.trim()) { toast.error("Scrie numele comenzii și tasta"); return; }
    const item: Control = { id: `custom-${Date.now()}`, action: newCmd.action.trim(), keys: { [platform]: newCmd.key.trim() }, description: newCmd.description.trim() || "Comandă personalizată.", category: cat === "toate" ? "tastatura" : cat, vehicles: ["toate"], source: "joc", custom: true };
    setStore((s) => ({ ...s, custom: [...s.custom, item] })); setNewCmd({ action: "", key: "", description: "" }); toast.success("Comanda ta a fost adăugată");
  };
  const removeCustom = (id: string) => setStore((s) => ({ ...s, custom: s.custom.filter((c) => c.id !== id) }));

  const download = (name: string, text: string, type: string) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
  };
  const onImport = async (f: File) => {
    try {
      const text = await f.text();
      const items: Control[] = f.name.endsWith(".csv") ? fromCsv(text) : (JSON.parse(text) as Control[]).filter((x) => x?.action && x.keys).map((x, i) => ({ ...x, id: x.id || `import-${Date.now()}-${i}`, custom: true, vehicles: x.vehicles ?? ["toate"], category: x.category ?? "tastatura", source: "joc" as const }));
      const builtin = new Set(controls.map((c) => c.id));
      const fresh = items.filter((x) => !builtin.has(x.id));
      setStore((s) => { const ids = new Set(fresh.map((x) => x.id)); return { ...s, custom: [...s.custom.filter((c) => !ids.has(c.id)), ...fresh] }; });
      toast.success(`Am importat ${fresh.length} comenzi`);
    } catch { toast.error("Fișierul nu a putut fi citit. Folosește JSON sau CSV exportat de aici."); }
  };

  const catLabel = (id: string) => CATEGORIES.find((x) => x.id === id);

  return (
    <div className="space-y-5">
      <header className="glass rounded-2xl border border-primary/30 p-5">
        <h1 className="text-3xl font-bold">⌨️ COMENZI {game}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{intro}</p>
        {sources.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{sources.map((source) => <Button key={source.url} asChild size="sm" variant="outline" className="h-auto whitespace-normal text-left"><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></Button>)}</div>}
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {platforms.map((p) => <Button key={p} type="button" variant={platform === p ? "default" : "outline"} aria-pressed={platform === p} onClick={() => setPlatform(p)} className="shrink-0">{p === "PC" ? "🖥️ PC" : p === "iOS" || p === "Android" ? `📱 ${p}` : `🎮 ${p}`}</Button>)}
      </div>

      {unsupported && <p role="status" className="border-l-2 border-primary px-4 py-3 text-sm text-muted-foreground">Manualul oficial FS26 nu precizează butoanele Nintendo Switch. Nu sunt afișate combinații presupuse sau comenzi tactile drept butoane Switch. Poți consulta manualul de mai sus sau adăuga separat comenzile tale.</p>}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <Input value={q} onChange={(e) => { setQ(e.target.value); setLimit(30); }} placeholder="Caută după comandă sau tastă (ex. Q, Ctrl, atașează)" aria-label="Caută comenzi" />
        <select aria-label="Categorie" value={cat} onChange={(e) => { setCat(e.target.value); setLimit(30); }} className="h-10 rounded-md border border-border bg-background px-3 text-sm">
          <option value="toate">Toate categoriile</option>
          {CATEGORIES.filter((x) => game !== "FS26" || controls.some((c) => c.category === x.id)).map((x) => <option key={x.id} value={x.id}>{x.icon} {x.label}</option>)}
        </select>
        <select aria-label="Tip vehicul" value={veh} onChange={(e) => setVeh(e.target.value)} className="h-10 rounded-md border border-border bg-background px-3 text-sm">
          {["toate", "pe jos", "tractor", "combină", "camion", "remorcă", "încărcător", "utilaj forestier", "construcții"].map((v) => <option key={v} value={v}>{v === "toate" ? "Toate vehiculele" : v}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={onlyFav ? "default" : "outline"} onClick={() => setOnlyFav((v) => !v)}>★ Favorite ({store.fav.length})</Button>
        <Button type="button" variant="outline" onClick={() => download(`comenzi-${game.toLowerCase()}.json`, JSON.stringify(all, null, 2), "application/json")}>Exportă JSON</Button>
        <Button type="button" variant="outline" onClick={() => download(`comenzi-${game.toLowerCase()}.csv`, toCsv(all), "text/csv")}>Exportă CSV</Button>
        <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>Importă JSON / CSV</Button>
        <input ref={fileRef} type="file" accept=".json,.csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImport(f); e.target.value = ""; }} />
        <Button type="button" variant="outline" onClick={resetAll}>Revino la implicite</Button>
      </div>

      {recent.length > 0 && <section><h2 className="mb-2 text-sm font-bold uppercase text-muted-foreground">Consultate recent</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">{recent.map((r) => <Button key={r.id} variant="outline" size="sm" type="button" onClick={() => { setQ(r.action); setCat("toate"); }} className="shrink-0 rounded-full border border-primary/30 px-3 py-1 text-xs hover:border-primary">{r.action}</Button>)}</div></section>}

      <p className="text-sm text-muted-foreground">{list.length} comenzi</p>
      {list.length === 0 && !unsupported && <p role="status" className="text-muted-foreground">Nicio comandă pentru filtrele alese.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {list.slice(0, limit).map((c) => {
          const changed = store.overrides[c.id]?.[platform];
          const cl = catLabel(c.category);
          return (
            <li key={c.id} onClick={() => view(c.id)} className="tilt rounded-xl border border-primary/25 bg-card/70 p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <div className="min-w-0"><h3 className="font-bold">{c.action}</h3><p className="text-xs text-muted-foreground">{cl?.icon} {cl?.label}{c.custom ? " · comanda mea" : ""}</p></div>
                <Button variant="ghost" size="icon" type="button" aria-pressed={store.fav.includes(c.id)} aria-label={store.fav.includes(c.id) ? "Scoate din favorite" : "Adaugă la favorite"} onClick={(e) => { e.stopPropagation(); toggleFav(c.id); }} className="shrink-0 text-xl text-primary"><Star className={store.fav.includes(c.id) ? "fill-primary" : ""} /></Button>
              </div>
              <div className="my-3">{editing === c.id ? (
                <div className="flex gap-2"><Input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Tasta ta" /><Button type="button" onClick={(e) => { e.stopPropagation(); saveKey(c.id); }}>Salvează</Button></div>
              ) : <Keys value={c.keys[platform]} />}</div>
              <p className="text-sm">{c.description}</p>
              {c.note && <p className="mt-1 text-xs text-muted-foreground">ℹ️ {c.note}</p>}
              <p className="mt-1 text-xs text-muted-foreground">Vehicule: {c.vehicles.join(", ")} · Platforme: {(Object.keys(c.keys) as Platform[]).filter((p) => c.keys[p]).join(", ")}{changed ? " · tastă modificată de tine" : ""}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setEditing(c.id); setDraft(c.keys[platform] ?? ""); }}>Schimbă tasta ({platform})</Button>
                {changed && <Button type="button" size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); resetOne(c.id); }}>Implicit</Button>}
                {c.custom && <Button type="button" size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); removeCustom(c.id); }}>Șterge</Button>}
              </div>
            </li>
          );
        })}
      </ul>
      {list.length > limit && <Button type="button" variant="outline" className="w-full" onClick={() => setLimit((l) => l + 30)}>Arată mai multe</Button>}

      <section className="glass rounded-2xl border border-primary/30 p-4 space-y-2">
        <h2 className="text-lg font-bold">➕ Comenzile mele</h2>
        <p className="text-xs text-muted-foreground">Se salvează pe acest dispozitiv, pentru platforma {platform}{cat !== "toate" ? ` și categoria ${catLabel(cat)?.label}` : ""}.</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Input placeholder="Numele comenzii" aria-label="Numele comenzii" value={newCmd.action} onChange={(e) => setNewCmd({ ...newCmd, action: e.target.value })} />
          <Input placeholder="Tasta (ex. Ctrl + B)" aria-label="Tasta" value={newCmd.key} onChange={(e) => setNewCmd({ ...newCmd, key: e.target.value })} />
          <Input placeholder="Explicație" aria-label="Explicație" value={newCmd.description} onChange={(e) => setNewCmd({ ...newCmd, description: e.target.value })} />
        </div>
        <Button type="button" onClick={addCustom}>Adaugă comanda</Button>
      </section>
    </div>
  );
}
