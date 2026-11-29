import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Check, Download, Laptop, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SettingsPage } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";
import { detectPlatform, type DevicePlatform } from "@/lib/platform";
import { useInstallPrompt } from "@/lib/use-install-prompt";
import { ExportAllCard } from "@/components/export/ExportAllCard";

export const Route = createFileRoute("/_authenticated/setari/descarca")({
  head: () => settingsHead("Descarcă FS GUIDE PRO", "Instalare reală pe iPhone, Android și PC, fără fișiere false."),
  component: DownloadSettings,
});

function Recommended({ show }: { show: boolean }) {
  return show ? <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"><Check className="h-3.5 w-3.5" />Recomandat pentru acest dispozitiv</span> : null;
}

function PlatformCard({ icon, title, description, recommended, children }: { icon: ReactNode; title: string; description: string; recommended: boolean; children: ReactNode }) {
  return <section className="farm-card flex h-full flex-col p-5 md:p-6">
    <div className="flex items-start justify-between gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">{icon}</span><Recommended show={recommended} /></div>
    <h2 className="mt-5 text-2xl font-bold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p>
    <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aplicație web · actualizată automat</span>
    <div className="mt-5 flex flex-1 flex-col gap-3">{children}</div>
  </section>;
}

function DownloadSettings() {
  const [platform, setPlatform] = useState<DevicePlatform>("desktop");
  const [safariHelp, setSafariHelp] = useState(false);
  const [androidHelp, setAndroidHelp] = useState(false);
  const [pcHelp, setPcHelp] = useState(false);
  const install = useInstallPrompt();
  useEffect(() => setPlatform(detectPlatform(navigator.userAgent, navigator.platform, navigator.maxTouchPoints)), []);

  const installBrowser = async (showHelp: () => void) => {
    if (!install) { showHelp(); return; }
    try {
      const accepted = await install();
      if (accepted) toast.success("Instalarea a fost acceptată.");
    } catch { toast.error("Instalarea automată nu este disponibilă. Urmează instrucțiunile afișate."); showHelp(); }
  };

  return <SettingsPage title="Descarcă FS GUIDE PRO" description="Alege metoda reală și sigură pentru dispozitivul tău." icon={Download}>
    <div className="grid items-stretch gap-5 xl:grid-cols-3">
      <PlatformCard icon={<Smartphone className="h-6 w-6" />} title="iPhone / iOS" description="PWA prin Safari sau profil WebClip descărcabil." recommended={platform === "ios"}>
        <Button onClick={() => setSafariHelp((value) => !value)} aria-expanded={safariHelp}>Instalează prin Safari</Button>
        {safariHelp && <ol className="list-decimal space-y-2 rounded-xl border border-border/60 bg-background/35 p-4 pl-8 text-sm text-muted-foreground"><li>Deschide aplicația în Safari.</li><li>Apasă <strong>Distribuie</strong>.</li><li>Alege <strong>Adaugă pe ecranul principal</strong>, apoi <strong>Adaugă</strong>.</li></ol>}
        <Button asChild variant="outline"><a href="/downloads/fs-guide-pro.mobileconfig" download="FS-GUIDE-PRO.mobileconfig"><Download className="h-4 w-4" />Descarcă profil iPhone</a></Button>
        <p className="text-xs leading-relaxed text-muted-foreground">Profilul <strong>nesemnat</strong> adaugă doar o pictogramă web, nu instalează o aplicație nativă și nu configurează VPN. După descărcare deschide Setări → Profil descărcat sau Setări → General → VPN și gestionare dispozitive → FS GUIDE PRO → Instalează.</p>
        <p className="text-xs text-muted-foreground">Nu există o versiune iOS nativă în App Store.</p>
      </PlatformCard>

      <PlatformCard icon={<Smartphone className="h-6 w-6" />} title="Android" description="Instalare oficială a aplicației web din browser." recommended={platform === "android"}>
        <Button onClick={() => { void installBrowser(() => setAndroidHelp(true)); }}><Download className="h-4 w-4" />Instalează din browser</Button>
        {(androidHelp || !install) && <ol className="list-decimal space-y-2 rounded-xl border border-border/60 bg-background/35 p-4 pl-8 text-sm text-muted-foreground"><li>Deschide aplicația în Chrome.</li><li>Deschide meniul browserului ⋮.</li><li>Alege <strong>Adaugă pe ecranul principal</strong> sau <strong>Instalează aplicația</strong>.</li></ol>}
        <p className="text-xs leading-relaxed text-muted-foreground">Nu este disponibil un APK semnat. Nu afișăm versiune, dimensiune sau istoric inventate și nu oferim fișiere din surse neverificate.</p>
      </PlatformCard>

      <PlatformCard icon={<Laptop className="h-6 w-6" />} title="PC / Laptop" description="Folosește versiunea web sau instaleaz-o pe Windows și macOS." recommended={platform === "desktop"}>
        <Button asChild><Link to="/"><Monitor className="h-4 w-4" />Deschide versiunea web</Link></Button>
        <Button variant="outline" onClick={() => { void installBrowser(() => setPcHelp(true)); }}><Download className="h-4 w-4" />Instalează pe PC</Button>
        {(pcHelp || !install) && <div className="rounded-xl border border-border/60 bg-background/35 p-4 text-sm text-muted-foreground"><p><strong>Windows:</strong> Chrome sau Edge → pictograma de instalare din bara de adresă.</p><p className="mt-2"><strong>macOS:</strong> Safari → Fișier → Adaugă în Dock; alternativ, Chrome → Instalează.</p></div>}
      </PlatformCard>
    </div>
    <ExportAllCard />
  </SettingsPage>;
}
