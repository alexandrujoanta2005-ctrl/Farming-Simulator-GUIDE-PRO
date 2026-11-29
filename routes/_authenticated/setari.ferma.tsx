import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Gamepad2, Layers3, Leaf, Map, Tractor, Wheat, Wrench } from "lucide-react";
import { SettingsLink, SettingsPage } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";

export const Route = createFileRoute("/_authenticated/setari/ferma")({
  head: () => settingsHead("Ferma mea", "Acces rapid la Farming-uri, utilaje, culturi, animale, hărți și ghiduri."),
  component: FarmSettings,
});

function FarmSettings() {
  return <SettingsPage title="Ferma mea" description="Toate secțiunile fermei și ghidurile tale, într-un singur loc." icon={Tractor}>
    <div className="grid gap-4 sm:grid-cols-2">
      <SettingsLink to="/toate" icon={Layers3} title="Toate Farming-urile" description="Alege ediția jocului" />
      <SettingsLink to="/fs25" icon={Tractor} title="Farming Simulator 25" description="Catalogul complet FS25" />
      <SettingsLink to="/fs22" icon={Gamepad2} title="Farming Simulator 22" description="Catalog și utilaje FS22" />
      <SettingsLink to="/toate" icon={Gamepad2} title="Farming Simulator 19" description="Ediție și disponibilitatea ghidurilor" />
      <SettingsLink to="/utilaje" icon={Wrench} title="Utilaje" description="Catalog și specificații" />
      <SettingsLink to="/culturi" icon={Wheat} title="Culturi" description="Ghiduri și calendar de recoltare" />
      <SettingsLink to="/animale" icon={Leaf} title="Animale" description="Îngrijire și utilaje necesare" />
      <SettingsLink to="/harta" icon={Map} title="Hărți" description="Hărți și ghiduri asociate" />
      <SettingsLink to="/cum-se-joaca" icon={BookOpen} title="Ghiduri" description="Lecții pentru începători și jucători" />
    </div>
  </SettingsPage>;
}
