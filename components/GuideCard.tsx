import { imgSrc } from "@/lib/img";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Gauge, Star } from "lucide-react";
import { Tilt } from "./Tilt";
import { CategoryEditDialog, EditPencil, GuideEditDialog } from "./admin/InlineEdit";
import type { Category, Guide } from "@/lib/types";
import { useFavorites } from "@/lib/favorites";

export function GuideCard({ g, cat }: { g: Guide; cat?: Category | undefined }) {
  const [edit, setEdit] = useState(false);
  const { isFav, toggle } = useFavorites();
  const attrs = (g.attributes ?? {}) as Record<string, string>;
  const requiredPower = attrs["Putere necesară"] ?? attrs["Putere maximă / necesară"];
  const referencePrice = g.game === "FS26" && attrs["Sursă preț"] === "FS25";
  const favorite = isFav(g.id);
  return (
    <div className="relative h-full">
      <EditPencil label={`Editează ${g.title}`} onClick={() => setEdit(true)} className="absolute right-3 top-3" />
      {edit && <GuideEditDialog g={g} open={edit} onOpenChange={setEdit} />}
      <button type="button" onClick={() => toggle(g.id)} aria-label={favorite ? "Scoate din favorite" : "Adaugă la favorite"} aria-pressed={favorite}
        className={`absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-xl transition-colors ${favorite ? "border-primary/60 bg-primary text-primary-foreground" : "border-border/70 bg-background/65 text-foreground hover:border-primary hover:text-primary"}`}>
        <Star className={`h-4 w-4 ${favorite ? "fill-current" : ""}`} />
      </button>
      <Tilt max={4}>
        <Link to="/ghid/$id" params={{ id: g.id }} className="farm-card group flex h-full flex-col overflow-hidden">
          {g.image_url && (
            <div className="relative overflow-hidden border-b border-border/50 bg-secondary/30">
              <img referrerPolicy="no-referrer" src={imgSrc(g.image_url)} alt={g.title} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-contain transition-transform duration-500 group-hover:scale-[1.025]" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/70 to-transparent" />
              <span className="absolute bottom-3 left-3 rounded-full border border-border/60 bg-background/70 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur-lg">{g.game}</span>
            </div>
          )}
          <div className="flex flex-1 flex-col p-4 md:p-5">
            <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              {cat && <span>{cat.emoji} {cat.name}</span>}
              {g.brand && <span className="text-foreground/70">· {g.brand}</span>}
              {!g.published && <span className="rounded-full bg-destructive/15 px-2 py-0.5 font-semibold text-destructive">Draft</span>}
            </div>
            <h3 className="line-clamp-2 text-xl font-bold leading-[1.08] transition-colors group-hover:text-primary">{g.title}</h3>
            {g.summary && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{g.summary}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              {g.horsepower ? <span className="inline-flex items-center gap-1 rounded-lg bg-secondary/70 px-2.5 py-1.5 font-semibold"><Gauge className="h-3.5 w-3.5 text-primary" />{g.horsepower} CP</span> : requiredPower ? <span className="inline-flex items-center gap-1 rounded-lg bg-secondary/70 px-2.5 py-1.5 font-semibold"><Gauge className="h-3.5 w-3.5 text-primary" />{requiredPower}</span> : null}
              {g.price != null ? <span title={referencePrice ? "Preț de referință FS25 pentru același utilaj" : undefined} className="rounded-lg bg-secondary/70 px-2.5 py-1.5 font-semibold">{g.price.toLocaleString("ro-RO")} €{referencePrice ? "*" : ""}</span> : g.game === "FS26" ? <span className="rounded-lg bg-secondary/70 px-2.5 py-1.5">Preț variabil</span> : null}
              <span className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1.5 text-primary">{g.difficulty}</span>
            </div>
            <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-primary">
              <span>Deschide ghidul</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/25 bg-primary/10 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"><ArrowUpRight className="h-4 w-4" /></span>
            </div>
          </div>
        </Link>
      </Tilt>
    </div>
  );
}

export function CategoryCard({ c }: { c: Category }) {
  const [edit, setEdit] = useState(false);
  return (
    <div className="relative h-full">
      <EditPencil label={`Editează ${c.name}`} onClick={() => setEdit(true)} className="absolute right-3 top-3" />
      {edit && <CategoryEditDialog c={c} open={edit} onOpenChange={setEdit} />}
      <Tilt max={6}>
        <Link to="/fs25/$categorie" params={{ categorie: c.slug }} className="farm-card group flex h-full items-center gap-4 p-5">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-accent to-secondary shadow-[inset_0_1px_0_oklch(1_0_0/0.08)] [transform-style:preserve-3d]">
            {c.image_url
              ? <img referrerPolicy="no-referrer" src={imgSrc(c.image_url)} alt="" loading="lazy" className="h-full w-full object-cover" />
              : <span className="pop-3d text-4xl transition-transform duration-500 group-hover:[transform:translateZ(45px)_rotateY(18deg)_scale(1.08)]">{c.emoji}</span>}
          </span>
          <div className="min-w-0 flex-1" style={{ transform: "translateZ(20px)" }}>
            <h3 className="pr-5 text-xl font-bold leading-tight transition-colors group-hover:text-primary">{c.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>
      </Tilt>
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="farm-card border-dashed p-8 text-center text-muted-foreground">{children}</div>;
}
