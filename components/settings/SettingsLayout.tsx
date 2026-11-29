import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type SettingsDestination = "/setari/cont" | "/setari/personalizare" | "/setari/notificari" | "/setari/ferma" | "/setari/ajutor" | "/setari/descarca" | "/admin" | "/toate" | "/fs25" | "/fs22" | "/utilaje" | "/culturi" | "/animale" | "/harta" | "/cum-se-joaca" | "/comenzi-fs25" | "/comenzi-fs22" | "/comenzi-fs26";

export function SettingsPage({ title, description, icon: Icon, children }: { title: string; description: string; icon: LucideIcon; children: ReactNode }) {
  return <div className="mx-auto max-w-4xl space-y-6">
    <Link to="/setari" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"><ArrowLeft className="h-4 w-4" />Înapoi la Setări</Link>
    <header className="farm-card overflow-hidden p-5 md:p-7">
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[var(--glow)]"><Icon className="h-6 w-6" /></span>
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Setări FS GUIDE PRO</p><h1 className="mt-1 text-3xl font-bold md:text-4xl">{title}</h1><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>
      </div>
    </header>
    {children}
  </div>;
}

export function SettingsLink({ to, icon: Icon, title, description }: { to: SettingsDestination; icon: LucideIcon; title: string; description: string }) {
  return <Link to={to} className="farm-card group flex min-h-24 items-center gap-4 p-4 md:p-5">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary transition-transform group-hover:scale-105"><Icon className="h-5 w-5" /></span>
    <span className="min-w-0 flex-1"><span className="block font-display text-xl font-bold">{title}</span><span className="mt-0.5 block text-sm text-muted-foreground">{description}</span></span>
    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
  </Link>;
}

export function PreferenceRow({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <div className="flex min-h-16 items-center justify-between gap-4 border-b border-border/50 py-4 last:border-0 last:pb-0 first:pt-0">
    <div className="min-w-0"><h3 className="font-semibold">{title}</h3>{description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}</div>
    <div className="shrink-0">{children}</div>
  </div>;
}
