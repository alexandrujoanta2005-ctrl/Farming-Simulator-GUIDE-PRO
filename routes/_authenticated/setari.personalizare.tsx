import { createFileRoute } from "@tanstack/react-router";
import { Moon, Palette, Sun, Type, Volume2, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PreferenceRow, SettingsPage } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";
import { TEXT_SIZE_OPTIONS, type TextSize } from "@/lib/text-size";
import { updatePreferences, usePreferences, type AccentPreference, type ThemePreference } from "@/lib/preferences";

export const Route = createFileRoute("/_authenticated/setari/personalizare")({
  head: () => settingsHead("Personalizare", "Temă, culoare, dimensiune, animații și sunete FS GUIDE PRO."),
  component: PersonalizationSettings,
});

function PersonalizationSettings() {
  const preferences = usePreferences();
  const save = (change: () => void) => {
    try { change(); } catch { toast.error("Preferința nu a putut fi salvată pe acest dispozitiv."); }
  };
  const theme = (value: ThemePreference) => save(() => updatePreferences({ theme: value }));
  const accent = (value: AccentPreference) => save(() => updatePreferences({ accent: value }));
  const textSize = (value: TextSize) => save(() => updatePreferences({ textSize: value }));

  return <SettingsPage title="Personalizare" description="Alegerea se aplică imediat și rămâne pe acest dispozitiv." icon={Palette}>
    <section className="farm-card p-5 md:p-6">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Sun className="h-5 w-5 text-primary" />Temă</h2>
      <div className="mt-4 grid grid-cols-2 gap-3" role="group" aria-label="Tema aplicației">
        <Button variant={preferences.theme === "dark" ? "default" : "outline"} aria-pressed={preferences.theme === "dark"} onClick={() => theme("dark")}><Moon className="h-4 w-4" />Întunecată</Button>
        <Button variant={preferences.theme === "light" ? "default" : "outline"} aria-pressed={preferences.theme === "light"} onClick={() => theme("light")}><Sun className="h-4 w-4" />Luminoasă</Button>
      </div>
    </section>

    <section className="farm-card p-5 md:p-6">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Palette className="h-5 w-5 text-primary" />Culoare aplicație</h2>
      <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Culoarea aplicației">
        {([ ["lime", "Lime"], ["emerald", "Verde"], ["gold", "Auriu"] ] as const).map(([value, label]) => <Button key={value} variant={preferences.accent === value ? "default" : "outline"} aria-pressed={preferences.accent === value} onClick={() => accent(value)} className="px-2">{label}</Button>)}
      </div>
    </section>

    <section className="farm-card p-5 md:p-6">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Type className="h-5 w-5 text-primary" />Text și butoane</h2><p className="mt-1 text-sm text-muted-foreground">Alege cât de mari să fie scrisul și butoanele.</p>
      <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Dimensiunea textului și a butoanelor">
        {TEXT_SIZE_OPTIONS.map((option) => <Button key={option.id} variant={preferences.textSize === option.id ? "default" : "outline"} aria-pressed={preferences.textSize === option.id} onClick={() => textSize(option.id)} className="h-auto min-h-11 px-2 py-2.5 leading-tight">{option.label}</Button>)}
      </div>
      <div className="mt-4 rounded-xl border border-border/60 bg-background/35 p-4"><p className="text-muted-foreground">Așa arată textul la dimensiunea aleasă.</p><Button variant="outline" className="mt-3" onClick={() => toast.success("Butonul exemplu funcționează.")}>Buton exemplu</Button></div>
    </section>

    <section className="farm-card p-5 md:p-6">
      <PreferenceRow title="Animații" description="Tranziții, efecte și scena 3D de pe pagina principală"><Switch aria-label="Animații" checked={preferences.animations} onCheckedChange={(animations) => save(() => updatePreferences({ animations }))} /></PreferenceRow>
      <PreferenceRow title="Sunete butoane" description="Un sunet discret la apăsarea butoanelor și legăturilor"><Switch aria-label="Sunete butoane" checked={preferences.sounds} onCheckedChange={(sounds) => save(() => updatePreferences({ sounds }))} /></PreferenceRow>
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-border/60 bg-background/35 p-3"><Zap className="h-5 w-5 text-primary" /><div><h3 className="font-semibold">Limbă: Română</h3><p className="text-sm text-muted-foreground">Momentan aplicația este disponibilă integral în limba română.</p></div></div>
    </section>
    <p className="flex items-center gap-2 text-sm text-muted-foreground"><Volume2 className="h-4 w-4 text-primary" />Sunetul video se controlează separat, din pagina principală.</p>
  </SettingsPage>;
}
