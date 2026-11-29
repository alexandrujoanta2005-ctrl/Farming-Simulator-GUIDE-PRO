import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isMachineSlug } from "./community-rules";

type Ctx = { supabase: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>; userId: string };

// Server-side admin check via has_role; RLS enforces the same rule on every write.
async function requireAdmin(context: Ctx) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error) throw new Error("Nu s-a putut verifica rolul: " + error.message);
  if (!data) throw new Error("Acces interzis: doar administratorul poate modifica conținutul.");
  return context.supabase;
}

function check(e: { message: string } | null) {
  if (e) throw new Error("Salvarea a eșuat: " + e.message);
}

export const adminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requireAdmin(context);
    const count = async (t: "guides" | "categories" | "messages" | "notifications") => {
      const { count, error } = await db.from(t).select("*", { count: "exact", head: true });
      check(error);
      return count ?? 0;
    };
    return { guides: await count("guides"), categories: await count("categories"), messages: await count("messages"), notifications: await count("notifications") };
  });

// Acceptă link complet, cale relativă (/...) sau gol (→ null)
const urlOrPath = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.union([z.string().url().max(max), z.string().startsWith("/").max(max)]).nullable().default(null),
  );

const guideSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  summary: z.string().max(500).default(""),
  content: z.string().max(20000).default(""),
  brand: z.string().max(100).default(""),
  horsepower: z.number().int().min(0).max(2000).nullable().default(null),
  difficulty: z.enum(["începător", "mediu", "avansat"]).default("începător"),
  image_url: urlOrPath(2000),
  price: z.number().int().min(0).max(100000000).nullable().default(null),
  game: z.string().trim().min(1).max(20).default("FS25"),
  mod_link: urlOrPath(1000),
  specs: z.string().max(5000).default(""),
  published: z.boolean().default(true),
  gallery: z.array(z.union([z.string().url().max(2000), z.string().startsWith("/").max(2000)])).max(30).default([]),
  pros: z.string().max(5000).default(""),
  cons: z.string().max(5000).default(""),
  good_for: z.string().max(5000).default(""),
  activities: z.string().max(5000).default(""),
  tips: z.string().max(10000).default(""),
  attributes: z.record(z.string().max(40), z.string().max(5000)).default({}),
});

export const saveGuide = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.input<typeof guideSchema>) => guideSchema.parse(d))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const { data: admin, error: roleError } = await db.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    check(roleError);
    if (!admin) {
      const { data: secondary, error } = await db.rpc("has_role", { _user_id: context.userId, _role: "secondary_admin" }); check(error);
      const category = await db.from("categories").select("slug").eq("id", data.category_id).maybeSingle(); check(category.error);
      if (!secondary || data.id || !isMachineSlug(category.data?.slug)) throw new Error("Poți doar adăuga tractoare și utilaje noi.");
    }
    const { id, ...rest } = data;
    if (id) {
      const { data: saved, error } = await db.from("guides").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id).select("id").maybeSingle();
      check(error);
      if (!saved) throw new Error("Elementul nu s-a putut salva.");
    } else {
      const { error } = await db.from("guides").insert(rest);
      check(error);
    }
    return { ok: true };
  });

const idSchema = z.object({ id: z.string().uuid() });

export const deleteGuide = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { error } = await db.from("guides").delete().eq("id", data.id);
    check(error);
    return { ok: true };
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { name: string; emoji: string; description: string }) =>
    z.object({ name: z.string().trim().min(1).max(80), emoji: z.string().max(8).default("🚜"), description: z.string().max(300).default("") }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const slug = data.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!slug) throw new Error("Nume invalid");
    const { error } = await db.from("categories").insert({ ...data, slug, sort_order: 100 });
    check(error);
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { error } = await db.from("categories").delete().eq("id", data.id);
    check(error);
    return { ok: true };
  });

export const saveMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { title: string; body: string }) => z.object({ title: z.string().trim().min(1).max(200), body: z.string().max(5000) }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { error } = await db.from("messages").insert(data);
    check(error);
    return { ok: true };
  });

export const deleteMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { error } = await db.from("messages").delete().eq("id", data.id);
    check(error);
    return { ok: true };
  });

export const saveNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { title: string; body: string; link: string | null }) =>
    z.object({ title: z.string().trim().min(1).max(200), body: z.string().max(1000), link: z.string().max(300).regex(/^\//, "Linkul trebuie să înceapă cu /").nullable() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { error } = await db.from("notifications").insert(data);
    check(error);
    return { ok: true };
  });

export const deleteNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { error } = await db.from("notifications").delete().eq("id", data.id);
    check(error);
    return { ok: true };
  });

export const exportAll = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
  const db = await requireAdmin(context);
  const [c, g, m, n] = await Promise.all([
    db.from("categories").select("*"),
    db.from("guides").select("*"),
    db.from("messages").select("*"),
    db.from("notifications").select("*"),
  ]);
  for (const r of [c, g, m, n]) check(r.error);
  return { exported_at: new Date().toISOString(), categories: c.data, guides: g.data, messages: m.data, notifications: n.data };
});

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { entries: Record<string, string> }) =>
    z.object({ entries: z.record(z.string().regex(/^[a-z0-9_]{1,40}$/), z.string().max(2000)) }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const rows = Object.entries(data.entries).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
    const { error } = await db.from("site_settings").upsert(rows);
    check(error);
    return { ok: true };
  });

export const updateCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; name: string; emoji: string; description: string; image_url: string | null }) =>
    z.object({ id: z.string().uuid(), name: z.string().trim().min(1).max(80), emoji: z.string().max(8), description: z.string().max(300), image_url: z.string().url().max(2000).nullable() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireAdmin(context);
    const { id, ...rest } = data;
    const { error } = await db.from("categories").update(rest).eq("id", id);
    check(error);
    return { ok: true };
  });
