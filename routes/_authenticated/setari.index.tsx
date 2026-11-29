import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell, Download, HelpCircle, Keyboard, Palette, Settings, ShieldCheck, Tractor, UserRound } from "lucide-react";
import { isAdminQuery } from "@/lib/queries";
import { SettingsLink } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";

export const Route = createFileRoute("/_authenticated/setari/")({
  head: () => settingsHead("Setări", "Cont, personalizare, controale FS25, FS22 și FS26, notificări, fermă și descărcare FS GUIDE PRO."),
  component: SettingsHome,
});

function SettingsHome() {
  const isAdmin = useQuery(isAdminQuery()).data === true;
  return <div className="mx-auto max-w-5xl space-y-7">
    <header className="farm-card overflow-hidden p-5 md:p-8">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[var(--glow)]"><Settings className="h-7 w-7" /></span>
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Aplicația ta, după preferințele tale</p><h1 className="mt-1 text-4xl font-bold md:text-5xl">Setări</h1><p className="mt-2 text-muted-foreground">Cont, aspect, notificări, fermă, ajutor și instalare pe dispozitive.</p></div>
      </div>
    </header>
    <div className="grid gap-4 md:grid-cols-2">
      <SettingsLink to="/setari/cont" icon={UserRound} title="Contul meu" description="Profil, editare, parolă, securitate și deconectare" />
      <SettingsLink to="/setari/personalizare" icon={Palette} title="Personalizare" description="Temă, culoare, limbă, dimensiune, animații și sunete" />
      <SettingsLink to="/setari/notificari" icon={Bell} title="Notificări" description="Ghiduri, utilaje, mesaje și actualizări" />
      <SettingsLink to="/setari/ferma" icon={Tractor} title="Ferma mea" description="Farming-uri, utilaje, culturi, animale, hărți și ghiduri" />
      <SettingsLink to="/setari/ajutor" icon={HelpCircle} title="Ajutor și suport" description="Contact, întrebări frecvente, probleme, feedback și FS CHAT" />
      {isAdmin && <SettingsLink to="/admin" icon={ShieldCheck} title="Administrare" description="Utilizatori, ghiduri, categorii, mesaje și statistici" />}
    </div>
    <section aria-labelledby="controls-heading" className="space-y-4">
      <h2 id="controls-heading" className="font-display text-2xl font-bold">Controale</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <SettingsLink to="/comenzi-fs25" icon={Keyboard} title="Comenzi FS25" description="PC, Xbox și PlayStation" />
        <SettingsLink to="/comenzi-fs22" icon={Keyboard} title="Comenzi FS22" description="PC, Xbox și PlayStation" />
        <SettingsLink to="/comenzi-fs26" icon={Keyboard} title="Comenzi FS26" description="iOS, Android și informații Nintendo Switch" />
      </div>
    </section>
    <SettingsLink to="/setari/descarca" icon={Download} title="Descarcă FS GUIDE PRO" description="iPhone, Android și PC — metoda potrivită dispozitivului tău" />
  </div>;
}
