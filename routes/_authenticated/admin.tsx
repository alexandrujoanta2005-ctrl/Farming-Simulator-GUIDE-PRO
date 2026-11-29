import { imgSrc } from "@/lib/img";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Bell, BookOpen, Download, FileJson, FileSpreadsheet, FolderPlus, FolderTree,
  Inbox, LayoutDashboard, Mail, Pencil, Plus, Send, ShieldCheck, Trash2, Users,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  adminStats, deleteCategory, deleteGuide, deleteMessage,
  deleteNotification, exportAll, saveCategory, saveMessage, saveNotification,
} from "@/lib/admin.functions";
import { isAdminQuery, categoriesQuery, guidesQuery, messagesQuery, notificationsQuery } from "@/lib/queries";
import { listAccounts } from "@/lib/community.functions";
import type { Category, Guide } from "@/lib/types";
import { AddGuideButton, CategoryEditDialog, GuideEditDialog } from "@/components/admin/InlineEdit";
import { FeedbackAdmin, UsersAdmin } from "@/components/admin/CommunityAdmin";
import { AdminCharts, StatsGrid } from "@/components/admin/AdminCharts";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administrator – FS GUIDE PRO" },
      { name: "description", content: "Panou de administrare FS GUIDE PRO." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Administrator – FS GUIDE PRO" },
      { property: "og:description", content: "Panou de administrare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

const input = "admin-input";
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Eroare necunoscută");

function AdminPage() {
  const s = useQuery(isAdminQuery());
  if (s.isLoading) return <div className="farm-card mx-auto mt-10 max-w-md p-8 text-center text-muted-foreground"><ShieldCheck className="mx-auto mb-3 h-8 w-8 animate-pulse text-primary" />Se verifică accesul…</div>;
  if (s.isError) return <p className="text-destructive">{errMsg(s.error)}</p>;
  if (!s.data)
    return (
      <div className="farm-card mx-auto mt-10 max-w-md p-8 text-center">
        <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-destructive" />
        <h1 className="text-2xl font-bold">Acces interzis</h1>
        <p className="mt-2 text-sm text-muted-foreground">Panoul de administrare este disponibil doar pentru administrator.</p>
      </div>
    );
  return <Dashboard />;
}

function Dashboard() {
  const stats = useServerFn(adminStats);
  const exp = useServerFn(exportAll);
  const fetchUsers = useServerFn(listAccounts);
  const [exporting, setExporting] = useState<"json" | "csv" | null>(null);
  const st = useQuery({ queryKey: ["admin-stats"], queryFn: () => stats() });
  const users = useQuery({ queryKey: ["admin-users-summary"], queryFn: () => fetchUsers({ data: { page: 1 } }) });
  const overview = st.data && users.data ? { ...st.data, users: users.data.total } : undefined;

  const download = async (fmt: "json" | "csv") => {
    setExporting(fmt);
    try {
      const d = await exp();
      let blob: Blob;
      if (fmt === "json") blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
      else {
        const rows = (d.guides ?? []) as Record<string, unknown>[];
        const cols = rows[0] ? Object.keys(rows[0]) : ["id"];
        const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        blob = new Blob([[cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n")], { type: "text/csv" });
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fs-guide-${fmt === "json" ? "export.json" : "ghiduri.csv"}`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success(`Export ${fmt.toUpperCase()} descărcat.`);
    } catch (e) { toast.error(errMsg(e)); }
    finally { setExporting(null); }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <section className="farm-card relative overflow-hidden p-5 md:p-7">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[var(--glow)] sm:flex"><LayoutDashboard className="h-7 w-7" /></span>
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary"><ShieldCheck className="h-3.5 w-3.5" /> Centru de control</p>
              <h1 className="mt-1 text-3xl font-bold md:text-4xl">Panou administrator</h1>
              <p className="mt-1 text-sm text-muted-foreground">Gestionează conținutul și comunitatea FS GUIDE PRO.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => download("json")} disabled={exporting !== null}>
              {exporting === "json" ? <Download className="animate-bounce" /> : <FileJson className="text-primary" />}
              {exporting === "json" ? "Se exportă…" : "Export JSON"}
            </Button>
            <Button variant="outline" onClick={() => download("csv")} disabled={exporting !== null}>
              {exporting === "csv" ? <Download className="animate-bounce" /> : <FileSpreadsheet className="text-primary" />}
              {exporting === "csv" ? "Se exportă…" : "Export CSV"}
            </Button>
          </div>
        </div>
      </section>

      {(st.isError || users.isError) && <p className="farm-card border-destructive/40 p-4 text-sm text-destructive">{errMsg(st.error ?? users.error)}</p>}
      <StatsGrid stats={overview} loading={st.isPending || users.isPending} />
      {overview && <AdminCharts stats={overview} />}

      <section className="farm-card p-3 md:p-5">
        <Tabs defaultValue="guides">
          <TabsList className="no-scrollbar flex h-auto w-full justify-start gap-1 overflow-x-auto">
            <TabsTrigger value="guides"><BookOpen />Conținut</TabsTrigger>
            <TabsTrigger value="categories"><FolderTree />Categorii</TabsTrigger>
            <TabsTrigger value="messages"><Mail />Mesaje</TabsTrigger>
            <TabsTrigger value="notifications"><Bell />Notificări</TabsTrigger>
            <TabsTrigger value="users"><Users />Utilizatori</TabsTrigger>
            <TabsTrigger value="feedback"><Inbox />Feedback privat</TabsTrigger>
          </TabsList>
          <TabsContent value="guides"><GuidesAdmin /></TabsContent>
          <TabsContent value="categories"><CategoriesAdmin /></TabsContent>
          <TabsContent value="messages"><MessagesAdmin /></TabsContent>
          <TabsContent value="notifications"><NotificationsAdmin /></TabsContent>
          <TabsContent value="users"><UsersAdmin /></TabsContent>
          <TabsContent value="feedback"><FeedbackAdmin /></TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function useRefresh() {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ["guides"] }), qc.invalidateQueries({ queryKey: ["guide"] }),
    qc.invalidateQueries({ queryKey: ["categories"] }), qc.invalidateQueries({ queryKey: ["messages"] }),
    qc.invalidateQueries({ queryKey: ["notifications"] }), qc.invalidateQueries({ queryKey: ["admin-stats"] }),
  ]);
}

function SectionHeading({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">{title}</h2><p className="mt-0.5 text-sm text-muted-foreground">{description}</p></div>{action}</div>;
}

function GuidesAdmin() {
  const cats = useQuery(categoriesQuery());
  const guides = useQuery(guidesQuery({ limit: 500 }));
  const del = useServerFn(deleteGuide);
  const refresh = useRefresh();
  const [editing, setEditing] = useState<Guide | null>(null);
  const [query, setQuery] = useState("");
  const catName = new Map((cats.data ?? []).map((c) => [c.id, `${c.emoji} ${c.name}`]));
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("ro");
    return (guides.data ?? []).filter((g) => !term || `${g.title} ${g.brand} ${catName.get(g.category_id) ?? ""}`.toLocaleLowerCase("ro").includes(term));
  }, [guides.data, query, cats.data]);
  return (
    <div>
      <SectionHeading title="Gestionare conținut" description="Editează, publică sau șterge ghidurile existente." action={<AddGuideButton />} />
      {editing && <GuideEditDialog key={editing.id} g={editing} open onOpenChange={(o) => !o && setEditing(null)} />}
      <input value={query} onChange={(e) => setQuery(e.target.value)} className={`${input} mb-4 max-w-md`} placeholder="Caută după nume, marcă sau categorie…" aria-label="Caută în ghidurile administratorului" />
      {guides.isError && <p className="text-destructive">{errMsg(guides.error)}</p>}
      {guides.data?.length === 0 && <p className="text-muted-foreground">Niciun element încă.</p>}
      <div className="space-y-2">
        {filtered.map((g) => (
          <article key={g.id} className="group flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/25 p-3 transition-all hover:border-primary/35 hover:bg-accent/25">
            <div className="flex min-w-0 items-center gap-3">
              {g.image_url ? <img referrerPolicy="no-referrer" src={imgSrc(g.image_url)} alt="" className="h-12 w-16 shrink-0 rounded-lg border border-border/40 bg-secondary/30 object-cover" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-secondary"><BookOpen className="h-5 w-5 text-primary" /></span>}
              <div className="min-w-0">
                <div className="flex items-center gap-2"><p className="truncate font-semibold">{g.title}</p>{!g.published && <span className="shrink-0 rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] font-bold text-destructive">DRAFT</span>}</div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{catName.get(g.category_id)} · {g.game}</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <Button size="sm" variant="outline" onClick={() => setEditing(g)} aria-label={`Editează ${g.title}`}><Pencil /><span className="hidden sm:inline">Editează</span></Button>
              <Button size="sm" variant="destructive" aria-label={`Șterge ${g.title}`} onClick={async () => {
                if (!confirm(`Ștergi ghidul „${g.title}”?`)) return;
                try { await del({ data: { id: g.id } }); toast.success("Ghid șters"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
              }}><Trash2 /><span className="hidden sm:inline">Șterge</span></Button>
            </div>
          </article>
        ))}
      </div>
      {guides.data && filtered.length === 0 && query && <p className="py-6 text-center text-sm text-muted-foreground">Niciun rezultat pentru căutarea aleasă.</p>}
    </div>
  );
}

function CategoriesAdmin() {
  const cats = useQuery(categoriesQuery());
  const save = useServerFn(saveCategory);
  const del = useServerFn(deleteCategory);
  const refresh = useRefresh();
  const [f, setF] = useState({ name: "", emoji: "🚜", description: "" });
  const [editing, setEditing] = useState<Category | null>(null);
  return (
    <div>
      <SectionHeading title="Categorii" description="Organizează catalogul în secțiuni ușor de explorat." />
      {editing && <CategoryEditDialog c={editing} open onOpenChange={(open) => { if (!open) setEditing(null); }} />}
      <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <form className="h-fit space-y-4 rounded-2xl border border-primary/15 bg-primary/[0.035] p-5" onSubmit={async (e) => {
          e.preventDefault();
          try { await save({ data: f }); toast.success("Categorie adăugată"); setF({ name: "", emoji: "🚜", description: "" }); await refresh(); } catch (e) { toast.error(errMsg(e)); }
        }}>
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><FolderPlus /></span><div><h3 className="text-xl font-bold">Categorie nouă</h3><p className="text-xs text-muted-foreground">Adaugă o secțiune în catalog</p></div></div>
          <label className="block space-y-1.5 text-xs font-semibold text-muted-foreground">Nume și pictogramă<div className="grid grid-cols-[4rem_1fr] gap-2"><input value={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.value })} className={`${input} text-center text-xl`} aria-label="Emoji" /><input required placeholder="Numele categoriei" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} /></div></label>
          <label className="block space-y-1.5 text-xs font-semibold text-muted-foreground">Descriere<textarea rows={3} placeholder="O scurtă descriere pentru utilizatori" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className={input} /></label>
          <Button type="submit"><Plus />Adaugă categoria</Button>
        </form>
        <div className="space-y-2">
          {cats.data?.map((c) => (
            <article key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/25 p-3 transition-colors hover:border-primary/35">
              <div className="flex min-w-0 items-center gap-3">{c.image_url ? <img referrerPolicy="no-referrer" src={imgSrc(c.image_url)} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-2xl">{c.emoji}</span>}<div className="min-w-0"><p className="truncate font-semibold">{c.name}</p><p className="truncate text-xs text-muted-foreground">{c.description || c.slug}</p></div></div>
              <div className="flex shrink-0 gap-1.5"><Button size="sm" variant="outline" aria-label={`Editează ${c.name}`} onClick={() => setEditing(c)}><Pencil /></Button><Button size="sm" variant="destructive" aria-label={`Șterge ${c.name}`} onClick={async () => {
                if (!confirm(`Ștergi categoria „${c.name}” și toate ghidurile ei?`)) return;
                try { await del({ data: { id: c.id } }); toast.success("Categorie ștearsă"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
              }}><Trash2 /></Button></div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function MessagesAdmin() {
  const list = useQuery(messagesQuery());
  const save = useServerFn(saveMessage);
  const del = useServerFn(deleteMessage);
  const refresh = useRefresh();
  const [f, setF] = useState({ title: "", body: "" });
  return (
    <div><SectionHeading title="Mesaje publice" description="Publică anunțuri vizibile pentru toți utilizatorii." /><div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <form className="h-fit space-y-4 rounded-2xl border border-primary/15 bg-primary/[0.035] p-5" onSubmit={async (e) => {
        e.preventDefault();
        try { await save({ data: f }); toast.success("Mesaj publicat"); setF({ title: "", body: "" }); await refresh(); } catch (e) { toast.error(errMsg(e)); }
      }}>
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Mail /></span><h3 className="text-xl font-bold">Publică mesaj</h3></div>
        <input required placeholder="Titlul mesajului" aria-label="Titlul mesajului" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} />
        <textarea rows={6} placeholder="Scrie anunțul…" aria-label="Conținutul mesajului" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={input} />
        <Button type="submit"><Send />Publică</Button>
      </form>
      <div className="space-y-2">
        {list.data?.length === 0 && <p className="text-muted-foreground">Niciun mesaj.</p>}
        {list.data?.map((m) => (
          <article key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/25 p-3.5 hover:border-primary/35">
            <div className="min-w-0"><p className="truncate font-semibold">{m.title}</p><p className="mt-0.5 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("ro-RO")}</p></div>
            <Button size="sm" variant="destructive" aria-label={`Șterge ${m.title}`} onClick={async () => {
              if (!confirm(`Ștergi mesajul „${m.title}”?`)) return;
              try { await del({ data: { id: m.id } }); toast.success("Mesaj șters"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
            }}><Trash2 /><span className="hidden sm:inline">Șterge</span></Button>
          </article>
        ))}
      </div>
    </div></div>
  );
}

function NotificationsAdmin() {
  const list = useQuery(notificationsQuery());
  const save = useServerFn(saveNotification);
  const del = useServerFn(deleteNotification);
  const refresh = useRefresh();
  const [f, setF] = useState({ title: "", body: "", link: "" });
  return (
    <div><SectionHeading title="Notificări" description="Trimite noutăți și legături către conținut important." /><div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <form className="h-fit space-y-4 rounded-2xl border border-primary/15 bg-primary/[0.035] p-5" onSubmit={async (e) => {
        e.preventDefault();
        try { await save({ data: { ...f, link: f.link.trim() || null } }); toast.success("Notificare trimisă"); setF({ title: "", body: "", link: "" }); await refresh(); } catch (e) { toast.error(errMsg(e)); }
      }}>
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bell /></span><h3 className="text-xl font-bold">Notificare nouă</h3></div>
        <input required placeholder="Titlu" aria-label="Titlul notificării" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} />
        <textarea rows={3} placeholder="Textul notificării" aria-label="Textul notificării" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={input} />
        <input placeholder="Link intern opțional (ex: /fs25/combine)" aria-label="Link intern opțional" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} className={input} />
        <Button type="submit"><Send />Trimite notificarea</Button>
      </form>
      <div className="space-y-2">
        {list.data?.length === 0 && <p className="text-muted-foreground">Nicio notificare.</p>}
        {list.data?.map((n) => (
          <article key={n.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/25 p-3.5 hover:border-primary/35">
            <div className="min-w-0"><p className="truncate font-semibold">{n.title}</p><p className="mt-0.5 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString("ro-RO")}</p></div>
            <Button size="sm" variant="destructive" aria-label={`Șterge ${n.title}`} onClick={async () => {
              if (!confirm(`Ștergi notificarea „${n.title}”?`)) return;
              try { await del({ data: { id: n.id } }); toast.success("Notificare ștearsă"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
            }}><Trash2 /><span className="hidden sm:inline">Șterge</span></Button>
          </article>
        ))}
      </div>
    </div></div>
  );
}
