import { createFileRoute } from "@tanstack/react-router";
import { ControlsPage } from "@/components/game/ControlsPage";
import { GAME_CONTROLS } from "@/lib/game-controls";

export const Route = createFileRoute("/_authenticated/comenzi-fs22")({
  head: () => ({ meta: [
    { title: "Comenzi FS22 – FS GUIDE PRO" },
    { name: "description", content: "Comenzile oficiale Farming Simulator 22 pentru PC/Mac, Xbox și PlayStation, cu căutare și favorite." },
    { property: "og:title", content: "Comenzi FS22 – FS GUIDE PRO" },
    { property: "og:description", content: "Taste și butoane din manualele oficiale GIANTS FS22, organizate pe categorii și platforme." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: FS22ControlsPage,
});

function FS22ControlsPage() {
  return <ControlsPage key="FS22" config={GAME_CONTROLS.FS22} />;
}