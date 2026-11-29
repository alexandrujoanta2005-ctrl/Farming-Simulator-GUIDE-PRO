import { imgSrc } from "@/lib/img";
import { Link, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bell, BookOpen, Download, Gamepad2, Home, Layers3, Leaf, LogOut, Map,
  MessageSquare, MessagesSquare, Search, Settings, Shield, Sparkles, Tractor,
  Wheat, Wifi, WifiOff, Wrench,
  Keyboard,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import backdrop from "@/assets/farm-backdrop.jpg";
import { accountQuery, isAdminQuery, messagesQuery, notificationsQuery, settingsQuery } from "@/lib/queries";
import { directMessagesQuery } from "@/lib/community-queries";
import { supabase } from "@/integrations/supabase/client";
import { usePresenceTracking } from "@/lib/presence";
import { countUnseen, useSeen } from "@/lib/seen";
import { AccountMenu } from "@/components/AccountMenu";
import { notificationDestination } from "@/lib/notification-link";
import { usePreferences } from "@/lib/preferences";
import { visibleNotifications } from "@/lib/notification-preferences";
import { toast } from "sonner";

const NAV: { to: string; label: string; Icon: LucideIcon }[] = [
  { to: "/", label: "Acasă", Icon: Home },
  { to: "/toate", label: "Toate Farming-urile", Icon: Layers3 },
  { to: "/fs25", label: "FS25", Icon: Tractor },
  { to: "/utilaje", label: "Utilaje", Icon: Wrench },
  { to: "/culturi", label: "Culturi", Icon: Wheat },
  { to: "/animale", label: "Animale", Icon: Leaf },
  { to: "/harta", label: "Hartă", Icon: Map },
  { to: "/mesaje", label: "Mesaje", Icon: MessageSquare },
  { to: "/cum-se-joaca", label: "Cum se joacă", Icon: Gamepad2 },
  { to: "/comenzi-fs25", label: "Comenzi FS25", Icon: Keyboard },
  { to: "/chat", label: "FS CHAT", Icon: MessagesSquare },
  { to: "/feedback", label: "Feedback", Icon: Sparkles },
];

type MobileItem = {
  to: "/" | "/fs25" | "/cautare" | "/mesaje" | "/cum-se-joaca";
  label: string;
  Icon: LucideIcon;
  picker?: boolean;
};

const MOBILE_NAV: MobileItem[] = [
  { to: "/", label: "Acasă", Icon: Home },
  { to: "/fs25", label: "Utilaje", Icon: Tractor, picker: true },
  { to: "/cautare", label: "Caută", Icon: Search },
  { to: "/mesaje", label: "Mesaje", Icon: MessageSquare },
  { to: "/cum-se-joaca", label: "Cum se joacă", Icon: BookOpen },
];

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-background bg-primary px-1 text-[10px] font-bold text-primary-foreground shadow-[var(--glow)]">
      {n > 9 ? "9+" : n}
    </span>
  );
}

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
}

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };
function useInstall() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", h);
    const done = () => setEvt(null);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", h); window.removeEventListener("appinstalled", done); };
  }, []);
  return evt ? async () => { await evt.prompt(); await evt.userChoice; setEvt(null); } : null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const online = useOnline();
  const install = useInstall();
  const [bellOpen, setBellOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [q, setQ] = useState("");
  const qc = useQueryClient();
  const isAdmin = useQuery(isAdminQuery()).data === true;
  usePresenceTracking();
  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { redirect: undefined }, replace: true });
  };
  const notifs = useQuery(notificationsQuery());
  const msgs = useQuery(messagesQuery());
  const direct = useQuery(directMessagesQuery());
  const account = useQuery(accountQuery());
  const settings = useQuery(settingsQuery()).data ?? {};
  const preferences = usePreferences();
  const filteredNotifs = useMemo(() => visibleNotifications(notifs.data ?? [], preferences.notifications), [notifs.data, preferences.notifications]);
  const nSeen = useSeen("notifications");
  const mSeen = useSeen("messages");
  const nUnseen = countUnseen(filteredNotifs.map((n) => n.id), nSeen.seen);
  const mUnseen = preferences.notifications.enabled && preferences.notifications.messages
    ? countUnseen((msgs.data ?? []).map((m) => m.id), mSeen.seen) + (direct.data ?? []).filter(m => m.recipient_id === account.data?.id && !m.read_at).length
    : 0;

  useEffect(() => {
    if (bellOpen) nSeen.markSeen(filteredNotifs.map((n) => n.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bellOpen, filteredNotifs]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/cautare", search: { q: q.trim() } });
  };

  return (
    <div className="relative min-h-screen pb-[calc(9rem+env(safe-area-inset-bottom))] md:pb-0">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
        <img referrerPolicy="no-referrer" src={backdrop} alt="" className="h-full w-full scale-110 object-cover opacity-[0.12] blur-[3px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/90 to-background" />
        <div className="ambient-grid absolute inset-0 opacity-70" />
        <div className="absolute -left-32 top-24 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-success/5 blur-3xl" />
      </div>

      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/72 pt-[env(safe-area-inset-top)] shadow-[0_12px_40px_-30px_oklch(0_0_0/1)] backdrop-blur-2xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-8">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Farming Simulator Guide Pro - Acasă">
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-primary/45 bg-primary text-primary-foreground shadow-[0_8px_24px_-10px_var(--primary)] transition-transform group-hover:-rotate-3 group-hover:scale-105">
              <Tractor className="h-6 w-6" strokeWidth={2.2} />
              <span className="absolute inset-x-1 top-0 h-px bg-primary-foreground/50" />
            </span>
            <span className="hidden leading-none sm:block">
              <span className="block font-display text-[15px] font-bold uppercase tracking-[0.08em] text-foreground">Farming Simulator</span>
              <span className="mt-1 block font-display text-sm font-bold uppercase tracking-[0.22em] text-primary">Guide Pro</span>
            </span>
          </Link>

          <form onSubmit={submit} className="relative ml-auto min-w-0 flex-1 md:mx-auto md:max-w-md lg:max-w-lg">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Caută utilaje, ghiduri…"
              aria-label="Căutare globală"
              className="h-10 w-full rounded-xl border border-border/70 bg-card/55 py-2 pl-10 pr-4 text-sm shadow-inner outline-none backdrop-blur-lg transition-all placeholder:text-muted-foreground/75 focus:border-primary/70 focus:bg-card/80 focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_10%,transparent)]"
            />
          </form>

          <div className="flex shrink-0 items-center gap-1">
            <span title={online ? "Online" : "Offline"} aria-label={online ? "Conectat" : "Offline"} className={`hidden h-9 w-9 items-center justify-center rounded-full sm:flex ${online ? "text-success" : "text-destructive"}`}>
              {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            </span>
            {install && (
              <Button size="sm" variant="outline" onClick={install} className="hidden lg:inline-flex">
                <Download /> Instalează
              </Button>
            )}
            <Button variant="ghost" size="icon" aria-label="Notificări" onClick={() => setBellOpen(true)} className="relative shrink-0 rounded-xl">
              <Bell className="h-5 w-5" />
              <Badge n={nUnseen} />
            </Button>
            <AccountMenu isAdmin={isAdmin} onSignOut={signOut} />
            {isAdmin && (
              <Link to="/admin" aria-label="Administrator" title="Administrator" className="hidden h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-primary xl:flex">
                <Shield className="h-5 w-5" />
              </Link>
            )}
            <button aria-label="Deconectare" title="Deconectare" onClick={signOut} className="hidden h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive xl:flex">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>

        <nav aria-label="Navigare principală" className="no-scrollbar mx-auto hidden max-w-[1440px] gap-1 overflow-x-auto px-5 pb-3 md:flex lg:px-8">
          {NAV.map(({ to, label, Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }}
              className="group relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-semibold text-muted-foreground transition-all hover:bg-accent/55 hover:text-foreground data-[status=active]:border data-[status=active]:border-primary/25 data-[status=active]:bg-primary/12 data-[status=active]:text-primary data-[status=active]:shadow-[inset_0_1px_0_color-mix(in_oklab,var(--primary)_12%,transparent)]">
              <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
              {label}
              {to === "/mesaje" && <Badge n={mUnseen} />}
            </Link>
          ))}
        </nav>
        {!online && <div className="bg-destructive py-1 text-center text-xs text-destructive-foreground">Ești offline — unele date pot fi indisponibile.</div>}
      </header>

      <main key={pathname} className="page-enter mx-auto max-w-[1440px] px-4 py-6 sm:px-5 md:py-8 lg:px-8">{children}</main>

      <Link to="/chat" aria-label="FS CHAT" className="btn-3d fixed bottom-24 right-4 z-30 flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-primary/60 bg-primary text-sm font-bold text-primary-foreground md:bottom-6 md:right-6 md:h-auto md:w-auto md:rounded-xl md:px-4 md:py-3">
        <MessagesSquare className="h-4 w-4" /><span className="hidden md:inline">FS CHAT</span>
      </Link>

      <nav aria-label="Navigare mobilă" className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-6 rounded-2xl border-primary/15 p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_18px_50px_-20px_oklch(0_0_0/1)] md:hidden">
        {MOBILE_NAV.map(({ to, label, Icon, picker }) =>
          picker ? (
            <button key={to} onClick={() => setGamesOpen(true)} aria-label="Alege Farming Simulator"
              className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-1.5 text-[10px] font-medium transition-colors ${pathname.startsWith("/fs25") || pathname.startsWith("/fs26") || pathname.startsWith("/fs22") ? "bg-primary/12 text-primary" : "text-muted-foreground"}`}>
              <span className="relative flex h-6 items-center"><Icon className="h-5 w-5" /></span>
              <span className="max-w-full whitespace-nowrap text-[9px]">{label}</span>
            </button>
          ) : (
            <Link key={to} to={to} {...(to === "/cautare" ? { search: { q: "" } } : {})} activeOptions={{ exact: to === "/" }}
              className="flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-1.5 text-[10px] font-medium text-muted-foreground transition-all data-[status=active]:bg-primary/12 data-[status=active]:text-primary">
              <span className="relative flex h-6 items-center"><Icon className="h-5 w-5" />{to === "/mesaje" && <Badge n={mUnseen} />}</span>
              <span className="max-w-full whitespace-nowrap text-[9px]">{label}</span>
            </Link>
          ),
        )}
        <Link to="/setari" className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-1.5 text-[10px] font-medium ${pathname.startsWith("/setari") || pathname === "/profil" ? "bg-primary/12 text-primary" : "text-muted-foreground"}`}>
          <Settings className="h-5 w-5" /><span>Setări</span>
        </Link>
      </nav>

      <Sheet open={bellOpen} onOpenChange={setBellOpen}>
        <SheetContent className="overflow-y-auto border-primary/20 bg-popover/95 backdrop-blur-2xl">
          <SheetHeader><SheetTitle className="flex items-center gap-2 text-2xl"><Bell className="h-5 w-5 text-primary" /> Notificări</SheetTitle></SheetHeader>
          <div className="mt-4 space-y-3 px-4 pb-6">
            {notifs.isError && <p className="text-sm text-destructive">Nu s-au putut încărca notificările.</p>}
            {filteredNotifs.length === 0 && <p className="text-sm text-muted-foreground">{preferences.notifications.enabled ? "Nicio notificare momentan." : "Notificările sunt dezactivate din Setări."}</p>}
            {filteredNotifs.map((n) => (
              <div key={n.id} className="farm-card p-4">
                <p className="font-semibold">{n.title}</p>
                {n.body && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{n.body}</p>}
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  {new Date(n.created_at).toLocaleString("ro-RO")}
                  {n.link && (
                    <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => {
                      if (!n.link) return;
                      const destination = notificationDestination(n.link, window.location.origin);
                      if (!destination) { toast.error("Adresa din notificare nu este validă."); return; }
                      setBellOpen(false);
                      if (destination.external) window.open(destination.href, "_blank", "noopener,noreferrer");
                      else void router.navigate({ href: destination.href });
                    }}>
                      Deschide →
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={gamesOpen} onOpenChange={setGamesOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl border-primary/20 bg-popover/95 backdrop-blur-2xl">
          <SheetHeader><SheetTitle className="flex items-center gap-2 text-2xl"><Tractor className="h-6 w-6 text-primary" /> Alege Farming Simulator</SheetTitle></SheetHeader>
          <div className="grid gap-3 p-4">
            <Link to="/fs25" onClick={() => setGamesOpen(false)} className="farm-card group flex items-center gap-4 p-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-secondary text-2xl">
                {settings["game_fs25_icon"] ? <img referrerPolicy="no-referrer" src={imgSrc(settings["game_fs25_icon"])} alt="" className="h-full w-full object-cover" /> : <Tractor className="h-7 w-7 text-primary" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold group-hover:text-primary">Farming Simulator 25</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">Catalog complet, utilaje și DLC-uri</span>
              </span>
            </Link>
            <Link to="/fs22" onClick={() => setGamesOpen(false)} className="farm-card group flex items-center gap-4 p-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-secondary text-2xl">
                {settings["game_fs22_icon"] ? <img referrerPolicy="no-referrer" src={imgSrc(settings["game_fs22_icon"])} alt="" className="h-full w-full object-cover" /> : <Tractor className="h-7 w-7 text-primary" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold group-hover:text-primary">Farming Simulator 22</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">Utilaje, ghiduri și DLC-uri FS22</span>
              </span>
            </Link>
            <Link to="/fs26" onClick={() => setGamesOpen(false)} className="farm-card group flex items-center gap-4 p-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-secondary text-2xl">
                {settings["game_fs26_icon"] ? <img referrerPolicy="no-referrer" src={imgSrc(settings["game_fs26_icon"])} alt="" className="h-full w-full object-cover" /> : "📱"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold group-hover:text-primary">Farming Simulator 26</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">Pentru telefon și tabletă</span>
              </span>
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
