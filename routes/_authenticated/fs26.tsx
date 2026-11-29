import { GameExtras } from "@/components/game/GameExtras";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { categoriesQuery, guidesQuery } from "@/lib/queries";
import { EmptyState, GuideCard } from "@/components/GuideCard";
import { AddGuideButton } from "@/components/admin/InlineEdit";
import { useFavorites } from "@/lib/favorites";
import type { Guide } from "@/lib/types";

const PAGE = 30;
const GROUPS = [
  ["Tractoare mici", "🚜"], ["Tractoare medii", "🚜"], ["Tractoare mari", "🚜"],
  ["Camioane", "🚚"], ["Recoltare cu combină", "🌾"], ["Recoltare furaje", "🌿"],
  ["Tehnologie pentru cartofi", "🥔"], ["Tehnologie pentru sfeclă", "🫜"],
  ["Tehnologie pentru trestie de zahăr", "🎋"], ["Tehnologie pentru bumbac", "☁️"],
  ["Struguri și măsline", "🍇"], ["Mașini forestiere", "🌲"], ["Mașini și pickup-uri", "🛻"],
  ["Manipularea paleților", "🏗️"], ["Remorci", "🚛"], ["Remorci cu șnec", "🌽"],
  ["Platforme joase", "🚚"], ["Pluguri", "⛏️"], ["Scarificatoare", "⛏️"],
  ["Cultivatoare", "🌱"], ["Semănători", "🌱"], ["Plantatoare", "🌱"],
  ["Protecția culturilor", "💧"], ["Împrăștiatoare de fertilizant", "🧂"],
  ["Împrăștiatoare de gunoi de grajd", "💩"], ["Cisterne pentru purin", "💧"],
  ["Cositoare", "🌿"], ["Răvășitoare", "🌿"], ["Andănătoare", "🌿"],
  ["Remorci pentru furaje", "🌿"], ["Balotare", "🟢"], ["Animale", "🐄"],
] as const;
const ORDER = new Map<string, number>(GROUPS.map(([name], index) => [name, index]));
const attrsOf = (g: Guide) => (g.attributes ?? {}) as Record<string, string>;
const groupOf = (g: Guide) => (attrsOf(g)["Categorie FS26"] ?? "Altele").split(" › ")[0]!;
const leafOf = (g: Guide) => (attrsOf(g)["Categorie FS26"] ?? "Altele").split(" › ").at(-1)!;
const powerOf = (g: Guide) => g.horsepower ?? Number((attrsOf(g)["Putere necesară"] ?? attrsOf(g)["Putere maximă / necesară"] ?? "").match(/\d+/)?.[0] ?? 0);

export const Route = createFileRoute("/_authenticated/fs26")({
  head: () => ({ meta: [
    { title: "Catalog FS26 Mobile – toate utilajele oficiale | FS GUIDE PRO" },
    { name: "description", content: "Toate utilajele oficiale Farming Simulator 26 Mobile: CP, putere necesară, preț, fotografii și ghiduri de utilizare." },
    { property: "og:title", content: "Catalog FS26 Mobile – utilaje oficiale" },
    { property: "og:description", content: "Tractoare, combine, unelte, remorci și utilaje forestiere FS26 Mobile cu specificații și ghiduri." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(categoriesQuery()),
    context.queryClient.ensureQueryData(guidesQuery({ game: "FS26", limit: 500 })),
  ]),
  component: Fs26Page,
});

function Fs26Page() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: machines } = useSuspenseQuery(guidesQuery({ game: "FS26", limit: 500 }));
  const [group, setGroup] = useState("toate");
  const [subcategory, setSubcategory] = useState("toate");
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("toate");
  const [minCp, setMinCp] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [sort, setSort] = useState<"categorie" | "cp" | "pret" | "nume">("categorie");
  const [shown, setShown] = useState(PAGE);
  const { isFav } = useFavorites();
  const byId = useMemo(() => new Map(cats.map((c) => [c.id, c])), [cats]);
  const groups = useMemo(() => Array.from(new Set(machines.map(groupOf))).sort((a, b) => (ORDER.get(a) ?? 99) - (ORDER.get(b) ?? 99)), [machines]);
  const subcategories = useMemo(() => Array.from(new Set(machines.filter((g) => group === "toate" || groupOf(g) === group).map(leafOf))).sort((a, b) => a.localeCompare(b, "ro")), [machines, group]);
  const brands = useMemo(() => Array.from(new Set(machines.map((g) => g.brand).filter(Boolean))).sort((a, b) => a.localeCompare(b)), [machines]);
  const list = useMemo(() => {
    const search = q.trim().toLowerCase();
    const cp = Number(minCp) || 0;
    return machines.filter((g) => {
      if (group !== "toate" && groupOf(g) !== group) return false;
      if (subcategory !== "toate" && leafOf(g) !== subcategory) return false;
      if (brand !== "toate" && g.brand !== brand) return false;
      if (onlyFav && !isFav(g.id)) return false;
      if (cp && powerOf(g) < cp) return false;
      return !search || `${g.brand} ${g.title} ${g.summary}`.toLowerCase().includes(search);
    }).sort((a, b) => sort === "cp" ? powerOf(b) - powerOf(a)
      : sort === "pret" ? (a.price ?? 1e12) - (b.price ?? 1e12)
      : sort === "nume" ? a.title.localeCompare(b.title)
      : (ORDER.get(groupOf(a)) ?? 99) - (ORDER.get(groupOf(b)) ?? 99) || leafOf(a).localeCompare(leafOf(b), "ro") || a.title.localeCompare(b.title));
  }, [machines, group, subcategory, brand, onlyFav, isFav, minCp, q, sort]);
  const chooseGroup = (value: string) => { setGroup(value); setSubcategory("toate"); setShown(PAGE); };
  const count = (name: string) => machines.filter((g) => groupOf(g) === name).length;

  return <div className="space-y-7">
    <section className="glass relative overflow-hidden rounded-3xl p-6 md:p-10">
      <p className="mb-2 text-sm font-semibold text-primary">📱 TELEFON ȘI TABLETĂ</p>
      <h1 className="text-4xl font-bold md:text-6xl"><span className="title-3d">Catalog</span> <span className="title-3d-neon">FS26</span></h1>
      <p className="mt-3 max-w-2xl text-foreground/80">Toate cele {machines.length} de intrări oficiale din FS26 Mobile: tractoare, combine, unelte, remorci și mașini forestiere, cu CP sau putere necesară, preț și ghid de utilizare.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link to="/garaj" className="btn-3d rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">🚜 Garajul meu FS26</Link>
        <Link to="/cum-se-joaca" className="rounded-xl border border-primary px-4 py-2.5 text-sm font-bold text-primary">📘 Cum se joacă</Link>
      </div>
    </section>

    <GameExtras game="FS26" />
    <section aria-label="Categorii FS26" className="glass rounded-3xl p-3 md:p-5">
      <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
        <GroupTab active={group === "toate"} onClick={() => chooseGroup("toate")} emoji="🏪" label="Tot catalogul" count={machines.length} />
        {groups.map((name) => <GroupTab key={name} active={group === name} onClick={() => chooseGroup(name)} emoji={GROUPS.find(([n]) => n === name)?.[1] ?? "🚜"} label={name} count={count(name)} />)}
      </div>
      {group !== "toate" && subcategories.length > 1 && <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
        <button type="button" aria-pressed={subcategory === "toate"} onClick={() => { setSubcategory("toate"); setShown(PAGE); }} className={`rounded-full border px-3 py-1.5 text-sm ${subcategory === "toate" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>Toate</button>
        {subcategories.map((name) => <button key={name} type="button" aria-pressed={subcategory === name} onClick={() => { setSubcategory(name); setShown(PAGE); }} className={`rounded-full border px-3 py-1.5 text-sm ${subcategory === name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{name}</button>)}
      </div>}
    </section>

    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{subcategory !== "toate" ? subcategory : group !== "toate" ? group : "Toate utilajele"} <span className="text-base text-muted-foreground">({list.length})</span></h2>
        <AddGuideButton defaultGame="FS26" />
      </div>
      <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder="Caută marcă sau model…" aria-label="Caută în catalogul FS26" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary sm:col-span-2 lg:col-span-4" />
        <select value={brand} onChange={(e) => { setBrand(e.target.value); setShown(PAGE); }} aria-label="Marcă" className="rounded-lg border border-input bg-card px-3 py-2 text-sm"><option value="toate">Toate mărcile</option>{brands.map((b) => <option key={b}>{b}</option>)}</select>
        <input type="number" inputMode="numeric" min={0} value={minCp} onChange={(e) => { setMinCp(e.target.value); setShown(PAGE); }} placeholder="CP minim / necesar" aria-label="CP minim sau necesar" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary" />
        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sortare" className="rounded-lg border border-input bg-card px-3 py-2 text-sm"><option value="categorie">Categorie</option><option value="cp">Putere (CP) ↓</option><option value="pret">Preț ↑</option><option value="nume">Nume A–Z</option></select>
        <button type="button" aria-pressed={onlyFav} onClick={() => { setOnlyFav(!onlyFav); setShown(PAGE); }} className={`rounded-lg border px-3 py-2 text-sm ${onlyFav ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"}`}>{onlyFav ? "★" : "☆"} Favorite</button>
      </div>
      {list.length === 0 ? <EmptyState>Niciun utilaj pentru filtrele alese.</EmptyState> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.slice(0, shown).map((g) => <GuideCard key={g.id} g={g} cat={byId.get(g.category_id)} />)}</div>}
      {list.length > shown && <div className="mt-5 text-center"><button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn-3d rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Arată mai multe ({list.length - shown} rămase)</button></div>}
    </section>
    <p className="text-xs leading-relaxed text-muted-foreground">* Prețurile marcate cu steluță sunt referințe documentate FS25 pentru același utilaj; celelalte sunt documentate pentru FS26. Configurațiile pot modifica prețul, iar uneltele fără motor afișează puterea necesară. Fiecare pagină include sursa datelor și propriul ghid practic, cu pași de utilizare și reglaje pentru model.</p>
  </div>;
}

function GroupTab({ active, onClick, emoji, label, count }: { active: boolean; onClick: () => void; emoji: string; label: string; count: number }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={`shrink-0 snap-start rounded-xl border px-3 py-2 text-left transition ${active ? "border-primary bg-primary text-primary-foreground shadow-[0_0_18px_var(--color-primary)]" : "border-border bg-card/70 hover:border-primary"}`}>
    <span className="block text-xl leading-none">{emoji}</span><span className="mt-1 block whitespace-nowrap text-sm font-semibold">{label}</span><span className={`block text-xs ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{count} utilaje</span>
  </button>;
}
