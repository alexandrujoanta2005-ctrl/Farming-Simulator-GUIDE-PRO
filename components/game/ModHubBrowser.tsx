import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, LoaderCircle, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { searchModHub } from "@/lib/modhub.functions";
import { useModFavorites } from "@/lib/mod-favorites";
import { imgSrc } from "@/lib/img";

export function ModHubBrowser({ game }: { game: "FS22" | "FS25" }) {
  const title = game === "FS22" ? "fs2022" : "fs2025";
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [saveError, setSaveError] = useState("");
  const fetchMods = useServerFn(searchModHub);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["modhub", title, q],
    queryFn: () => fetchMods({ data: { title, q } }),
    staleTime: 300_000,
    retry: 1,
  });
  const { favs, isFav, toggle } = useModFavorites();
  const list = favoritesOnly ? favs.filter((m) => m.url.endsWith(`title=${title}`)) : data ?? [];
  return <div className="space-y-4">
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setQ(input.trim()); setFavoritesOnly(false); }}>
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Caută moduri</span>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={input} maxLength={80} onChange={(e) => setInput(e.target.value)} placeholder="John Deere, hartă, remorcă…" className="h-12 w-full rounded-xl border border-border bg-background/60 pl-9 pr-3" />
      </label>
      <Button type="submit" className="h-12"><Search />Caută</Button>
    </form>
    <div className="flex flex-wrap gap-2" aria-label="Lista de moduri">
      <Button variant={favoritesOnly ? "outline" : "default"} onClick={() => { setFavoritesOnly(false); setInput(""); setQ(""); }}>Moduri populare</Button>
      <Button variant={favoritesOnly ? "default" : "outline"} onClick={() => setFavoritesOnly(true)}><Star />Favorite ({favs.filter((m) => m.url.endsWith(`title=${title}`)).length})</Button>
    </div>
    {saveError && <p role="alert" className="text-sm text-destructive">{saveError}</p>}
    {!favoritesOnly && isPending && <p role="status" className="flex items-center gap-2 text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" />Se încarcă modurile…</p>}
    {!favoritesOnly && isError && <div role="alert" className="space-y-2"><p>ModHub nu este disponibil acum.</p><Button variant="outline" onClick={() => void refetch()}>Încearcă din nou</Button></div>}
    {!isPending && !isError && !list.length && <p className="text-muted-foreground">{favoritesOnly ? "Nu ai moduri favorite pentru acest joc." : "Nu s-au găsit moduri."}</p>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((m) => <article key={m.url} className="overflow-hidden rounded-lg border border-border bg-card/60">
        <div className="relative aspect-video bg-secondary/40">
          <img src={imgSrc(m.image)} alt={m.title} referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-contain" />
          <Button size="icon" variant="secondary" className="absolute right-2 top-2" aria-label={`${isFav(m) ? "Elimină" : "Adaugă"} ${m.title} ${isFav(m) ? "din" : "la"} favorite`} aria-pressed={isFav(m)} title="Favorite" onClick={() => {
            try { toggle(m); setSaveError(""); } catch { setSaveError("Favoritul nu a putut fi salvat pe acest dispozitiv."); }
          }}><Star className={isFav(m) ? "fill-primary text-primary" : ""} /></Button>
        </div>
        <div className="space-y-2 p-4">
          <h3 className="break-words text-lg font-bold">{m.title}</h3>
          <p className="text-sm text-muted-foreground">{m.author}</p>
          {m.rating && <p className="flex items-center gap-1 text-sm text-primary"><Star className="h-4 w-4" />{m.rating}</p>}
          <Button asChild variant="outline" className="w-full"><a href={m.url} target="_blank" rel="noopener noreferrer"><ExternalLink />Descarcă din ModHub</a></Button>
        </div>
      </article>)}
    </div>
  </div>;
}