import { imgSrc } from "@/lib/img";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EditPencil, GameIconEditDialog } from "@/components/admin/InlineEdit";
import { settingsQuery } from "@/lib/queries";

type Game = { id: "fs26" | "fs25" | "fs22" | "fs19" | "fs17"; name: string; year?: number; active: boolean; mobile?: boolean };

const GAMES: Game[] = [
  { id: "fs26", name: "Farming Simulator 26", active: true, mobile: true },
  { id: "fs25", name: "Farming Simulator 25", year: 2024, active: true },
  { id: "fs22", name: "Farming Simulator 22", year: 2021, active: true },
  { id: "fs19", name: "Farming Simulator 19", year: 2018, active: false },
  { id: "fs17", name: "Farming Simulator 17", year: 2016, active: false },
];

export const Route = createFileRoute("/_authenticated/toate")({
  head: () => ({
    meta: [
      { title: "Toate Farming-urile – FS GUIDE PRO" },
      { name: "description", content: "Toate edițiile Farming Simulator și ghidurile disponibile." },
      { property: "og:title", content: "Toate Farming-urile – FS GUIDE PRO" },
      { property: "og:description", content: "Toate edițiile Farming Simulator." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery()),
  component: AllGames,
});

function AllGames() {
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const [editing, setEditing] = useState<Game | null>(null);

  return (
    <div>
      <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Alege ediția</p><h1 className="mt-1 text-3xl font-bold md:text-4xl">Toate Farming-urile</h1><p className="mt-1 text-muted-foreground">Catalog și ghiduri pentru versiunea ta de joc.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">
        {GAMES.map((g) => {
          const icon = settings[`game_${g.id}_icon`] ?? "";
          const content = (
            <>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-secondary text-4xl">
                {icon ? <img referrerPolicy="no-referrer" src={imgSrc(icon)} alt="" className="h-full w-full object-cover" /> : g.mobile ? "📱" : "🚜"}
              </span>
              <span className="min-w-0">
                <span className={`block text-xs ${g.active ? "text-primary" : "text-muted-foreground"}`}>
                  {g.active ? "● Catalog disponibil" : "Ghiduri în curând"}
                </span>
                <span className="mt-1 block text-2xl font-bold">{g.name}</span>
                <span className="block text-sm text-muted-foreground">
                  {g.mobile ? "Joc pentru mobil (telefon și tabletă)" : `Lansat în ${g.year}`}
                </span>
              </span>
            </>
          );
          return (
            <div key={g.id} className={`relative p-5 ${g.active ? "farm-card" : "rounded-xl border border-border/40 bg-card/50"}`}>
              <EditPencil label={`Schimbă pictograma ${g.name}`} onClick={() => setEditing(g)} className="absolute right-3 top-3" />
              {g.active ? (
                <Link to={g.id === "fs26" ? "/fs26" : g.id === "fs22" ? "/fs22" : "/fs25"} className="flex items-center gap-4 pr-10">{content}</Link>
              ) : (
                <div className="flex items-center gap-4 pr-10">{content}</div>
              )}
              {g.mobile && <Link to="/garaj" className="mt-4 inline-block rounded-md bg-primary px-3 py-2 text-sm font-bold text-primary-foreground">🚜 Garajul meu FS26</Link>}
            </div>
          );
        })}
      </div>
      {editing && (
        <GameIconEditDialog
          key={editing.id}
          game={editing.id}
          name={editing.name}
          value={settings[`game_${editing.id}_icon`] ?? ""}
          open
          onOpenChange={(open) => { if (!open) setEditing(null); }}
        />
      )}
    </div>
  );
}
