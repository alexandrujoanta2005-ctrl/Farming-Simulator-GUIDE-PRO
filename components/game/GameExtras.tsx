import { imgSrc } from "@/lib/img";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PawPrint, Puzzle } from "lucide-react";
import { GAME_ANIMALS, type GameKey } from "@/lib/game-animals";
import { ModHubBrowser } from "./ModHubBrowser";

const NAMES: Record<GameKey, string> = { FS22: "Farming Simulator 22", FS25: "Farming Simulator 25", FS26: "Farming Simulator 26 Mobile" };

export function GameExtras({ game }: { game: GameKey }) {
  const [open, setOpen] = useState<"animale" | "moduri" | null>(null);
  const tab = (id: "animale" | "moduri", label: string, Icon: typeof PawPrint) => (
    <button type="button" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}
      className={`btn-3d flex flex-1 items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-semibold transition ${open === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary/40"}`}>
      <Icon className="h-5 w-5" />{label}
    </button>
  );
  return (
    <section aria-label={`Animale și moduri ${game}`} className="glass space-y-4 rounded-3xl p-3 md:p-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        {tab("animale", "Animale din joc", PawPrint)}
        {tab("moduri", "Moduri ModHub", Puzzle)}
      </div>
      {open === "animale" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GAME_ANIMALS[game].map((a) => (
              <article key={a.name} className="tilt overflow-hidden rounded-2xl border border-border bg-card/60">
                <img referrerPolicy="no-referrer" src={imgSrc(a.image)} alt={a.name} loading="lazy" className="aspect-video w-full bg-secondary/40 object-cover" />
                <div className="p-4">
                <p className="flex items-center gap-2 text-lg font-bold"><span className="text-3xl" aria-hidden>{a.emoji}</span>{a.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{a.info}</p>
                {a.dlc && <p className="mt-2 inline-block rounded-full border border-primary/50 px-2 py-0.5 text-xs text-primary">DLC {a.dlc}</p>}
                </div>
              </article>
            ))}
          </div>
          {game === "FS25" && <Link to="/fs25/$categorie" params={{ categorie: "animale" }} className="inline-block font-semibold text-primary">Deschide ghidurile animalelor FS25 →</Link>}
        </div>
      )}
      {open === "moduri" && (game !== "FS26" ? (
        <ModHubBrowser game={game} />
      ) : (
        <p className="text-sm text-muted-foreground">{NAMES[game]} nu are ModHub: jocurile de pe telefon nu acceptă moduri. Conținutul suplimentar vine doar prin actualizări și DLC-uri oficiale.</p>
      ))}
    </section>
  );
}
