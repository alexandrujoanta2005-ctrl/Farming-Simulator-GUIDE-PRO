import { useState } from "react";
import { Archive, CheckCircle2, AlertTriangle, Share } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buildExport, deliverFile, downloadBlob, type Progress } from "@/lib/export-all";

type Result = Awaited<ReturnType<typeof buildExport>>;

export function ExportAllCard() {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const run = async () => {
    setBusy(true); setResult(null);
    try { const r = await buildExport(setProgress); setResult(r); toast.success("Arhiva este gata și verificată."); }
    catch (e) { toast.error(`Exportul a eșuat: ${(e as Error).message}`); }
    finally { setBusy(false); setProgress(null); }
  };
  const pct = progress && progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return <section className="farm-card mt-5 p-5 md:p-6">
    <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary"><Archive className="h-6 w-6" /></span>
      <div><h2 className="text-2xl font-bold">Exportă toate datele / Transferă către altă aplicație</h2>
      <p className="text-sm text-muted-foreground">Un singur ZIP cu data.json (categorii, utilaje, ghiduri, setări, date salvate pe telefon) și toate imaginile.</p></div></div>
    <div className="mt-5 flex flex-wrap gap-3">
      <Button onClick={() => { void run(); }} disabled={busy}><Archive className="h-4 w-4" />{busy ? "Se pregătește…" : "Pregătește exportul"}</Button>
      {result && <>
        <Button variant="outline" onClick={() => { void deliverFile(result.blob, result.filename); }}><Share className="h-4 w-4" />Salvează în Fișiere / Distribuie</Button>
        <Button variant="ghost" onClick={() => downloadBlob(result.blob, result.filename)}>Descarcă ZIP</Button>
      </>}
    </div>
    {progress && <div className="mt-4"><p className="text-sm">{progress.stage} — {progress.done}/{progress.total}</p><div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} /></div></div>}
    {result && <div className="mt-5 space-y-3 rounded-xl border border-border/60 bg-background/35 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold">{result.verification.ok ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <AlertTriangle className="h-4 w-4 text-destructive" />}
        Verificare arhivă: {result.verification.ok ? "OK" : "probleme găsite"} · {result.verification.files} fișiere · {(result.blob.size / 1048576).toFixed(1)} MB</p>
      <p>Categorii: {result.counts.categories} · Utilaje/ghiduri: {result.counts.guides} · Setări: {result.counts.site_settings} · Imagini: {result.counts.images}</p>
      {result.report.length === 0 ? <p className="text-primary">Totul a fost inclus.</p> : <details><summary className="cursor-pointer font-semibold text-destructive">{result.report.length} elemente nu au putut fi incluse (vezi și raport.json din arhivă)</summary>
        <ul className="mt-2 max-h-60 space-y-1 overflow-auto text-xs text-muted-foreground">{result.report.map((r) => <li key={r.ref} className="break-all">[{r.type}] {r.ref} — {r.reason}</li>)}</ul></details>}
      <p className="text-xs text-muted-foreground">Pe iPhone: apasă „Salvează în Fișiere / Distribuie”, apoi „Salvează în Fișiere”.</p>
    </div>}
  </section>;
}
