import JSZip from "jszip";
import { supabase } from "@/integrations/supabase/client";
import { imgSrc } from "@/lib/img";

export const EXPORT_FORMAT = "fs-guide-pro-export";
export const EXPORT_VERSION = 1;

const IMAGE_RE = /^https?:\/\/\S+?(\.(png|jpe?g|webp|gif|svg|avif)(\?|#|$)|\/storage\/v1\/object\/)/i;

/** Collects every image URL found anywhere inside a value (deep). */
export function collectImageUrls(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === "string") { if (IMAGE_RE.test(value.trim())) out.add(value.trim()); }
  else if (Array.isArray(value)) value.forEach((v) => collectImageUrls(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectImageUrls(v, out));
  return out;
}

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg", "image/avif": "avif" };

export function imageFileName(index: number, url: string, mime: string): string {
  const ext = EXT[mime.split(";")[0]?.trim() ?? ""] ?? (url.split("?")[0]?.match(/\.([a-z0-9]{3,4})$/i)?.[1]?.toLowerCase() ?? "bin");
  return `images/${String(index + 1).padStart(5, "0")}.${ext}`;
}

export type ReportItem = { type: string; ref: string; reason: string };
export type Progress = { stage: string; done: number; total: number };

async function readAll(table: "guides" | "categories" | "site_settings"): Promise<Record<string, unknown>[]> {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select("*").range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...(data as Record<string, unknown>[]));
    if (!data || data.length < 1000) break;
  }
  return rows;
}

function localData(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || key.startsWith("sb-") || key.includes("auth-token")) continue; // never export sign-in sessions
    const raw = localStorage.getItem(key);
    try { out[key] = raw === null ? null : JSON.parse(raw); } catch { out[key] = raw; }
  }
  return out;
}

export async function buildExport(onProgress: (p: Progress) => void) {
  const report: ReportItem[] = [];
  onProgress({ stage: "Citesc datele", done: 0, total: 3 });
  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const t of ["categories", "guides", "site_settings"] as const) {
    try { tables[t] = await readAll(t); } catch (e) { tables[t] = []; report.push({ type: "tabel", ref: t, reason: (e as Error).message }); }
    onProgress({ stage: "Citesc datele", done: Object.keys(tables).length, total: 3 });
  }
  const local = localData();
  const urls = [...collectImageUrls([tables, local])];
  const zip = new JSZip();
  const imageMap: Record<string, string> = {};
  let done = 0;
  const queue = [...urls.entries()];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [i, url] = next;
      try {
        const res = await fetch(imgSrc(url) ?? url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (!blob.size) throw new Error("fișier gol");
        const name = imageFileName(i, url, blob.type || res.headers.get("content-type") || "");
        zip.file(name, blob);
        imageMap[url] = name;
      } catch (e) { report.push({ type: "imagine", ref: url, reason: (e as Error).message || "nu s-a putut descărca" }); }
      onProgress({ stage: "Descarc imaginile", done: ++done, total: urls.length });
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));

  const data = {
    format: EXPORT_FORMAT, version: EXPORT_VERSION, app: "Farming Simulator GUIDE PRO",
    exported_at: new Date().toISOString(),
    counts: { categories: tables["categories"]?.length ?? 0, guides: tables["guides"]?.length ?? 0, site_settings: tables["site_settings"]?.length ?? 0, images: Object.keys(imageMap).length, images_missing: urls.length - Object.keys(imageMap).length },
    tables, device_data: local,
    images: imageMap, // original URL -> path inside the ZIP
  };
  zip.file("data.json", JSON.stringify(data, null, 2));
  zip.file("raport.json", JSON.stringify({ generated_at: data.exported_at, not_included: report }, null, 2));
  zip.file("CITESTE-MA.txt", `Export FS GUIDE PRO (${data.exported_at})\n\ndata.json  - toate datele (format ${EXPORT_FORMAT} v${EXPORT_VERSION}); câmpul "images" leagă fiecare URL original de fișierul din images/\nimages/    - toate imaginile\nraport.json - ce nu a putut fi inclus\n\nCategorii: ${data.counts.categories}\nGhiduri/utilaje: ${data.counts.guides}\nImagini: ${data.counts.images} (lipsă: ${data.counts.images_missing})\n`);

  onProgress({ stage: "Creez arhiva ZIP", done: 0, total: 1 });
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });

  // Verification: reopen the archive and check every file declared in data.json is present
  onProgress({ stage: "Verific arhiva", done: 0, total: 1 });
  const check = await JSZip.loadAsync(blob);
  const parsed = JSON.parse(await check.file("data.json")!.async("string")) as typeof data;
  const missingInZip = Object.values(parsed.images).filter((p) => !check.file(p));
  const verification = { ok: missingInZip.length === 0 && parsed.counts.guides === data.counts.guides, files: Object.keys(check.files).length, missingInZip };
  return { blob, counts: data.counts, report, verification, filename: `FS-GUIDE-PRO-export-${data.exported_at.slice(0, 10)}.zip` };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** On iPhone opens the share sheet ("Salvează în Fișiere"); elsewhere downloads. */
export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: "application/zip" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (e) { if ((e as DOMException).name === "AbortError") return; }
  }
  downloadBlob(blob, filename);
}
