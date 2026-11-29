import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Bell, BookOpen, FolderTree, Mail, Users, type LucideIcon } from "lucide-react";

export type OverviewStats = {
  guides: number;
  categories: number;
  messages: number;
  notifications: number;
  users: number;
};

export function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 700, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{display.toLocaleString("ro-RO")}</>;
}

const STAT_META: { key: keyof OverviewStats; label: string; hint: string; Icon: LucideIcon }[] = [
  { key: "guides", label: "Ghiduri", hint: "Conținut publicat și ciorne", Icon: BookOpen },
  { key: "categories", label: "Categorii", hint: "Secțiuni active în catalog", Icon: FolderTree },
  { key: "messages", label: "Mesaje", hint: "Anunțuri pentru utilizatori", Icon: Mail },
  { key: "users", label: "Utilizatori", hint: "Conturi înregistrate și oaspeți", Icon: Users },
  { key: "notifications", label: "Notificări", hint: "Notificări trimise", Icon: Bell },
];

export function StatsGrid({ stats, loading }: { stats?: OverviewStats | undefined; loading: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {STAT_META.map(({ key, label, hint, Icon }, index) => (
        <article key={key} className="farm-card stat-enter group overflow-hidden p-4 md:p-5" style={{ animationDelay: `${index * 70}ms` }}>
          <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-colors group-hover:bg-primary/10" />
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary animate-[icon-pulse_3.5s_ease-in-out_infinite]" style={{ animationDelay: `${index * 250}ms` }}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-border/50 bg-background/35 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Live</span>
          </div>
          <p className="mt-5 font-display text-4xl font-bold leading-none text-foreground">
            {stats ? <AnimatedNumber value={stats[key]} /> : <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-muted" aria-label={loading ? "Se încarcă" : "Indisponibil"} />}
          </p>
          <h2 className="mt-3 text-sm font-semibold text-foreground">{label}</h2>
          <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{hint}</p>
        </article>
      ))}
    </div>
  );
}

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  color: "var(--foreground)",
  boxShadow: "var(--shadow-card)",
};

export function AdminCharts({ stats }: { stats: OverviewStats }) {
  const bars = useMemo(() => [
    { name: "Ghiduri", value: stats.guides },
    { name: "Categorii", value: stats.categories },
    { name: "Mesaje", value: stats.messages },
    { name: "Utilizatori", value: stats.users },
    { name: "Notificări", value: stats.notifications },
  ], [stats.guides, stats.categories, stats.messages, stats.users, stats.notifications]);
  const content = useMemo(() => [
    { name: "Ghiduri", value: stats.guides, fill: "var(--primary)" },
    { name: "Categorii", value: stats.categories, fill: "var(--success)" },
    { name: "Mesaje", value: stats.messages, fill: "var(--harvest)" },
    { name: "Notificări", value: stats.notifications, fill: "var(--muted-foreground)" },
  ].filter((item) => item.value > 0), [stats.guides, stats.categories, stats.messages, stats.notifications]);

  return (
    <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
      <section className="farm-card p-4 md:p-6" aria-labelledby="overview-chart-title">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Analitică</p>
            <h2 id="overview-chart-title" className="mt-1 text-xl font-bold">Privire de ansamblu</h2>
            <p className="mt-1 text-sm text-muted-foreground">Totaluri actuale din aplicație</p>
          </div>
          <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Date reale</span>
        </div>
        <div className="h-[280px] w-full" role="img" aria-label="Grafic cu numărul de ghiduri, categorii, mesaje, utilizatori și notificări">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bars} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeOpacity={0.28} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} interval={0} />
              <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "var(--primary)", fillOpacity: 0.05 }} contentStyle={tooltipStyle} labelStyle={{ color: "var(--foreground)", fontWeight: 600 }} itemStyle={{ color: "var(--primary)" }} />
              <Bar dataKey="value" name="Total" fill="var(--primary)" radius={[8, 8, 3, 3]} maxBarSize={48} animationDuration={750} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="farm-card p-4 md:p-6" aria-labelledby="content-chart-title">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Conținut</p>
        <h2 id="content-chart-title" className="mt-1 text-xl font-bold">Distribuția elementelor</h2>
        <p className="mt-1 text-sm text-muted-foreground">Ghiduri, categorii și comunicări</p>
        {content.length ? (
          <>
            <div className="mx-auto h-[190px] w-full" role="img" aria-label="Grafic circular cu distribuția conținutului">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={content} dataKey="value" nameKey="name" innerRadius={54} outerRadius={78} paddingAngle={4} stroke="var(--card)" strokeWidth={3} animationDuration={750}>
                    {content.map((item) => <Cell key={item.name} fill={item.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "var(--foreground)" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {content.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg border border-border/45 bg-background/25 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground"><span className="h-2 w-2 rounded-full" style={{ background: item.fill }} />{item.name}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </>
        ) : <p className="py-16 text-center text-sm text-muted-foreground">Nu există încă date pentru acest grafic.</p>}
      </section>
    </div>
  );
}
