import { createFileRoute } from "@tanstack/react-router";
import { ControlsPage } from "@/components/game/ControlsPage";
import { GAME_CONTROLS } from "@/lib/game-controls";

export const Route = createFileRoute("/_authenticated/comenzi-fs26")({
  head: () => ({ meta: [
    { title: "Comenzi FS26 – FS GUIDE PRO" },
    { name: "description", content: "Comenzile tactile Farming Simulator 26 din manualul oficial GIANTS pentru iOS și Android, cu starea documentării Nintendo Switch." },
    { property: "og:title", content: "Comenzi FS26 – FS GUIDE PRO" },
    { property: "og:description", content: "Butoanele tactile din manualul FS26, cu căutare, favorite și comenzi personale separate pe dispozitiv." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: FS26ControlsPage,
});

function FS26ControlsPage() {
  return <ControlsPage key="FS26" config={GAME_CONTROLS.FS26} />;
}