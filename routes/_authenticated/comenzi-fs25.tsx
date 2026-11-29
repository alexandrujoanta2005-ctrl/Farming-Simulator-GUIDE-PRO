import { createFileRoute } from "@tanstack/react-router";
import { ControlsPage } from "@/components/game/ControlsPage";
import { GAME_CONTROLS } from "@/lib/game-controls";

export const Route = createFileRoute("/_authenticated/comenzi-fs25")({
  head: () => ({ meta: [
    { title: "Comenzi FS25 – FS GUIDE PRO" },
    { name: "description", content: "Toate comenzile implicite din Farming Simulator 25 pentru PC, Xbox și PlayStation." },
    { property: "og:title", content: "Comenzi FS25" },
    { property: "og:description", content: "Tastele reale din manualul oficial FS25, cu căutare, favorite și comenzile tale." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: FS25ControlsPage,
});

function FS25ControlsPage() {
  return <ControlsPage key="FS25" config={GAME_CONTROLS.FS25} />;
}
